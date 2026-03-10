import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ResendSignatureLinkCommand } from './resend-signature-link.command';
import {
  ISignatureRequestRepository,
  SIGNATURE_REQUEST_REPOSITORY,
  IInspectionRepository,
  INSPECTION_REPOSITORY,
} from '../../../domain/repositories';
import {
  IEmailService,
  EMAIL_SERVICE,
} from '../../../infrastructure/services/email';
import { SignatureRequestStatus } from '@inventory-poc/shared-kernel';

@CommandHandler(ResendSignatureLinkCommand)
export class ResendSignatureLinkHandler
  implements ICommandHandler<ResendSignatureLinkCommand, void>
{
  private readonly logger = new Logger(ResendSignatureLinkHandler.name);

  constructor(
    @Inject(SIGNATURE_REQUEST_REPOSITORY)
    private readonly signatureRequestRepository: ISignatureRequestRepository,
    @Inject(INSPECTION_REPOSITORY)
    private readonly inspectionRepository: IInspectionRepository,
    @Inject(EMAIL_SERVICE)
    private readonly emailService: IEmailService,
    private readonly configService: ConfigService,
  ) {}

  async execute(command: ResendSignatureLinkCommand): Promise<void> {
    const signatureRequest =
      await this.signatureRequestRepository.findActiveByInspectionId(
        command.inspectionId,
      );

    if (!signatureRequest) {
      throw new NotFoundException(
        `No active signature request found for inspection ${command.inspectionId}`,
      );
    }

    if (
      signatureRequest.status === SignatureRequestStatus.COMPLETED ||
      signatureRequest.status === SignatureRequestStatus.CANCELLED ||
      signatureRequest.status === SignatureRequestStatus.EXPIRED
    ) {
      throw new BadRequestException(
        `Cannot resend link for a signature request with status ${signatureRequest.status}`,
      );
    }

    if (signatureRequest.isExpired()) {
      throw new BadRequestException('Cannot resend link: signature request has expired');
    }

    // Find the signer by email
    const signer = signatureRequest.signers.find(
      (s) => s.email.toLowerCase() === command.signerEmail.toLowerCase(),
    );

    if (!signer) {
      throw new NotFoundException(
        `No signer found with email ${command.signerEmail}`,
      );
    }

    if (signer.status === 'SIGNED') {
      throw new BadRequestException(
        `Signer ${command.signerEmail} has already signed this document`,
      );
    }

    // Load inspection for metadata
    const inspection = await this.inspectionRepository.findById(
      signatureRequest.inspectionId,
    );
    const inspectionAddress = inspection?.propertyId.value ?? signatureRequest.inspectionId.value;
    const inspectionDate = inspection?.scheduledDate ?? null;

    const signatureBaseUrl = this.configService.get<string>(
      'SIGNATURE_PAGE_BASE_URL',
      'http://localhost:5173/sign',
    );

    await this.emailService.sendSignatureRequest({
      signerName: signer.name,
      signerEmail: signer.email,
      inspectionAddress,
      inspectionDate,
      signatureToken: signer.token,
      signaturePageUrl: `${signatureBaseUrl}/${signer.token}`,
      expiresAt: signatureRequest.expiresAt,
    });

    this.logger.log(
      `Resent signature link to ${command.signerEmail} for inspection ${command.inspectionId}`,
    );
  }
}
