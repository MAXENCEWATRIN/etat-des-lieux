import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, NotFoundException, BadRequestException } from '@nestjs/common';
import { CancelSignatureCommand } from './cancel-signature.command';
import {
  ISignatureRequestRepository,
  SIGNATURE_REQUEST_REPOSITORY,
} from '../../../domain/repositories';
import { SignatureRequestStatus } from '@inventory-poc/shared-kernel';

@CommandHandler(CancelSignatureCommand)
export class CancelSignatureHandler
  implements ICommandHandler<CancelSignatureCommand, void>
{
  constructor(
    @Inject(SIGNATURE_REQUEST_REPOSITORY)
    private readonly signatureRequestRepository: ISignatureRequestRepository,
  ) {}

  async execute(command: CancelSignatureCommand): Promise<void> {
    const signatureRequest =
      await this.signatureRequestRepository.findActiveByInspectionId(
        command.inspectionId,
      );

    if (!signatureRequest) {
      throw new NotFoundException(
        `No active signature request found for inspection ${command.inspectionId}`,
      );
    }

    if (signatureRequest.status === SignatureRequestStatus.COMPLETED) {
      throw new BadRequestException('Cannot cancel a completed signature request');
    }

    if (signatureRequest.status === SignatureRequestStatus.CANCELLED) {
      throw new BadRequestException('Signature request is already cancelled');
    }

    signatureRequest.cancel(command.reason);

    await this.signatureRequestRepository.save(signatureRequest);
  }
}
