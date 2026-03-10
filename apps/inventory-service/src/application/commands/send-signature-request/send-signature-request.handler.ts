import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SendSignatureRequestCommand } from './send-signature-request.command';
import {
  IInspectionRepository,
  INSPECTION_REPOSITORY,
  ISignatureRequestRepository,
  SIGNATURE_REQUEST_REPOSITORY,
} from '../../../domain/repositories';
import { InspectionId } from '../../../domain/identifiers';
import { InspectionNotFoundException } from '../../../domain/exceptions';
import { SignatureRequest, SignatureProof } from '../../../domain/entities/signature-request.entity';
import { SignerRole, SignatureMode, InspectionStatus } from '@inventory-poc/shared-kernel';
import {
  ISignatureService,
  SIGNATURE_SERVICE,
} from '../../../infrastructure/services/signature';
import {
  IStorageService,
  STORAGE_SERVICE,
} from '../../../infrastructure/services/storage';
import {
  IEmailService,
  EMAIL_SERVICE,
} from '../../../infrastructure/services/email';

export interface SendSignatureRequestResult {
  signatureRequestId: string;
  /** Tokens are only included for IN_PRESENCE mode (agent needs them on-site) */
  signers: { email: string; name: string; token?: string }[];
}

@CommandHandler(SendSignatureRequestCommand)
export class SendSignatureRequestHandler
  implements ICommandHandler<SendSignatureRequestCommand, SendSignatureRequestResult>
{
  private readonly logger = new Logger(SendSignatureRequestHandler.name);

  constructor(
    @Inject(INSPECTION_REPOSITORY)
    private readonly inspectionRepository: IInspectionRepository,
    @Inject(SIGNATURE_REQUEST_REPOSITORY)
    private readonly signatureRequestRepository: ISignatureRequestRepository,
    @Inject(SIGNATURE_SERVICE)
    private readonly signatureService: ISignatureService,
    @Inject(STORAGE_SERVICE)
    private readonly storageService: IStorageService,
    @Inject(EMAIL_SERVICE)
    private readonly emailService: IEmailService,
    private readonly configService: ConfigService,
  ) {}

  async execute(command: SendSignatureRequestCommand): Promise<SendSignatureRequestResult> {
    const inspectionId = InspectionId.fromString(command.inspectionId);

    // 1. Load inspection and validate state
    const inspection = await this.inspectionRepository.findById(inspectionId);
    if (!inspection) {
      throw new InspectionNotFoundException(command.inspectionId);
    }

    if (inspection.status !== InspectionStatus.COMPLETED) {
      throw new BadRequestException(
        `Inspection must be COMPLETED to send a signature request. Current status: ${inspection.status}`,
      );
    }

    if (!inspection.pdfUrl) {
      throw new BadRequestException(
        'Inspection PDF must be generated before sending a signature request',
      );
    }

    // 2. Derive the storage key from pdfUrl
    // pdfUrl is a full URL; we need the storage key which is inspections/{id}/report-*.pdf
    const pdfStorageKey = this.extractStorageKey(inspection.pdfUrl);

    // 3. Download PDF from S3
    const pdfBuffer = await this.storageService.download(pdfStorageKey);

    // 4. Compute SHA-256 hash
    const documentSha256 = this.signatureService.computeHash(pdfBuffer);

    // 5. Compute expiration date
    const expiryDays = this.configService.get<number>('SIGNATURE_EXPIRY_DAYS', 7);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiryDays);

    // 6. Create domain entity
    const signatureRequest = SignatureRequest.create(
      inspectionId,
      pdfStorageKey,
      documentSha256,
      command.mode,
      command.signers,
      expiresAt,
    );

    // 7. Sign as agent immediately
    const agentProof: SignatureProof = {
      signerRole: SignerRole.AGENT,
      signerName: command.agentSignature.agentName,
      signerEmail: command.agentSignature.agentEmail,
      signedAt: new Date(),
      ipAddress: command.agentSignature.ipAddress,
      userAgent: command.agentSignature.userAgent,
      documentSha256,
      signatureImageData: command.agentSignature.signatureImageData,
    };

    signatureRequest.signByAgent(agentProof);

    // 8. Persist
    await this.signatureRequestRepository.save(signatureRequest);

    // 9. Send emails only for REMOTE mode
    if (command.mode === SignatureMode.REMOTE) {
      const signatureBaseUrl = this.configService.get<string>(
        'SIGNATURE_PAGE_BASE_URL',
        'http://localhost:5173/sign',
      );

      const propertyAddress = inspection.propertyId.value; // fallback if no address loaded

      for (const signer of signatureRequest.signers) {
        try {
          await this.emailService.sendSignatureRequest({
            signerName: signer.name,
            signerEmail: signer.email,
            inspectionAddress: propertyAddress,
            inspectionDate: inspection.scheduledDate,
            signatureToken: signer.token,
            signaturePageUrl: `${signatureBaseUrl}/${signer.token}`,
            expiresAt: signatureRequest.expiresAt,
          });
        } catch (err) {
          this.logger.warn(
            `Failed to send signature email to ${signer.email}: ` +
              (err instanceof Error ? err.message : String(err)),
          );
        }
      }
    }

    return {
      signatureRequestId: signatureRequest.id.value,
      signers: signatureRequest.signers.map((s) => ({
        email: s.email,
        name: s.name,
        // Only expose tokens for IN_PRESENCE mode (agent uses them on-site)
        ...(command.mode === SignatureMode.IN_PRESENCE ? { token: s.token } : {}),
      })),
    };
  }

  /**
   * Extract the S3 storage key from a full URL.
   * The storage key is the path after the bucket base URL.
   */
  private extractStorageKey(pdfUrl: string): string {
    try {
      const url = new URL(pdfUrl);
      // Remove the leading slash from pathname
      const pathname = url.pathname.startsWith('/') ? url.pathname.slice(1) : url.pathname;
      // For MinIO/S3, the bucket name may be part of the path: /bucket/key
      // We need to check if there is a bucket prefix to strip
      const bucketName = this.configService.get<string>('S3_BUCKET_NAME', 'inventory-photos');
      if (pathname.startsWith(bucketName + '/')) {
        return pathname.slice(bucketName.length + 1);
      }
      return pathname;
    } catch {
      // If URL parsing fails, assume the value is already a storage key
      return pdfUrl;
    }
  }
}
