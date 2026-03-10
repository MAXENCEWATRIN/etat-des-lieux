import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { SubmitTenantSignatureCommand } from './submit-tenant-signature.command';
import {
  IInspectionRepository,
  INSPECTION_REPOSITORY,
  ISignatureRequestRepository,
  SIGNATURE_REQUEST_REPOSITORY,
} from '../../../domain/repositories';
import { InspectionId } from '../../../domain/identifiers';
import { SignatureProof, SignatureRequest } from '../../../domain/entities/signature-request.entity';
import { SignerRole, SignatureRequestStatus } from '@inventory-poc/shared-kernel';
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

export interface SubmitTenantSignatureResult {
  status: SignatureRequestStatus;
  signedPdfUrl?: string;
}

@CommandHandler(SubmitTenantSignatureCommand)
export class SubmitTenantSignatureHandler
  implements ICommandHandler<SubmitTenantSignatureCommand, SubmitTenantSignatureResult>
{
  private readonly logger = new Logger(SubmitTenantSignatureHandler.name);

  constructor(
    @Inject(SIGNATURE_REQUEST_REPOSITORY)
    private readonly signatureRequestRepository: ISignatureRequestRepository,
    @Inject(INSPECTION_REPOSITORY)
    private readonly inspectionRepository: IInspectionRepository,
    @Inject(SIGNATURE_SERVICE)
    private readonly signatureService: ISignatureService,
    @Inject(STORAGE_SERVICE)
    private readonly storageService: IStorageService,
    @Inject(EMAIL_SERVICE)
    private readonly emailService: IEmailService,
  ) {}

  async execute(command: SubmitTenantSignatureCommand): Promise<SubmitTenantSignatureResult> {
    // 1. Load signature request by token
    const signatureRequest = await this.signatureRequestRepository.findByToken(command.token);
    if (!signatureRequest) {
      throw new NotFoundException(`No signature request found for token ${command.token}`);
    }

    // 2. Check expiration
    if (signatureRequest.isExpired()) {
      throw new BadRequestException('Signature link has expired');
    }

    // 3. Check if already signed by this token
    const signer = signatureRequest.getSignerByToken(command.token);
    if (!signer) {
      throw new NotFoundException(`No signer found for token ${command.token}`);
    }
    if (signer.status === 'SIGNED') {
      throw new BadRequestException('Signer has already signed this document');
    }

    // 4. Build proof
    const proof: SignatureProof = {
      signerRole: SignerRole.TENANT,
      signerName: command.signerName,
      signerEmail: signer.email,
      signedAt: new Date(),
      ipAddress: command.ipAddress,
      userAgent: command.userAgent,
      documentSha256: signatureRequest.documentSha256,
      signatureImageData: command.signatureImageData,
      reservations: command.reservations
        ? command.reservations.split('\n').filter((r) => r.trim().length > 0)
        : undefined,
    };

    // 5. Apply signature on domain entity
    signatureRequest.signByTenant(command.token, proof);

    let signedPdfUrl: string | undefined;

    // 6. If all signed, generate signed PDF and update inspection
    if (signatureRequest.status === SignatureRequestStatus.COMPLETED) {
      signedPdfUrl = await this.handleCompletedSignature(signatureRequest);
    }

    // 7. Persist signature request
    await this.signatureRequestRepository.save(signatureRequest);

    return {
      status: signatureRequest.status,
      signedPdfUrl,
    };
  }

  private async handleCompletedSignature(
    signatureRequest: SignatureRequest,
  ): Promise<string> {
    // a. Download original PDF
    const originalPdf = await this.storageService.download(signatureRequest.pdfStorageKey);

    // b. Collect all proofs (agent + all tenants)
    const allProofs: SignatureProof[] = [];

    if (signatureRequest.agentProof) {
      allProofs.push(signatureRequest.agentProof);
    }

    for (const signer of signatureRequest.signers) {
      if (signer.proof) {
        allProofs.push(signer.proof);
      }
    }

    // c. Generate signed PDF
    const { buffer: signedPdfBuffer } = await this.signatureService.generateSignedPdf(
      originalPdf,
      allProofs,
    );

    // d. Upload signed PDF
    const inspectionId = signatureRequest.inspectionId.value;
    const signedKey = `inspections/${inspectionId}/report-signed-${Date.now()}.pdf`;
    const uploadResult = await this.storageService.upload(signedKey, signedPdfBuffer, 'application/pdf');

    // e. Update signature request with signed key
    signatureRequest.setSignedPdfStorageKey(signedKey);

    // f. Load inspection, call sign() and setSignedPdfUrl()
    const inspectionId_ = InspectionId.fromString(inspectionId);
    const inspection = await this.inspectionRepository.findById(inspectionId_);
    if (inspection) {
      inspection.sign();
      inspection.setSignedPdfUrl(uploadResult.url);
      await this.inspectionRepository.save(inspection);
    } else {
      this.logger.warn(`Inspection ${inspectionId} not found after completing signature`);
    }

    // g. Send confirmation emails to all signatories
    const signedPdfUrl = uploadResult.url;
    const inspectionAddress = inspection?.propertyId.value ?? inspectionId;
    const signedAt = signatureRequest.completedAt ?? new Date();

    // Agent confirmation
    if (signatureRequest.agentProof) {
      try {
        await this.emailService.sendSignatureConfirmation({
          signerName: signatureRequest.agentProof.signerName,
          signerEmail: signatureRequest.agentProof.signerEmail,
          inspectionAddress,
          signedAt,
          signedPdfUrl,
        });
      } catch (err) {
        this.logger.warn(
          `Failed to send confirmation to agent ${signatureRequest.agentProof.signerEmail}: ` +
            (err instanceof Error ? err.message : String(err)),
        );
      }
    }

    // Tenant confirmations
    for (const signer of signatureRequest.getSignedSigners()) {
      try {
        await this.emailService.sendSignatureConfirmation({
          signerName: signer.name,
          signerEmail: signer.email,
          inspectionAddress,
          signedAt: signer.proof?.signedAt ?? signedAt,
          signedPdfUrl,
        });
      } catch (err) {
        this.logger.warn(
          `Failed to send confirmation to tenant ${signer.email}: ` +
            (err instanceof Error ? err.message : String(err)),
        );
      }
    }

    return signedPdfUrl;
  }
}
