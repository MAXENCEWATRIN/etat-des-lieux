import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject, NotFoundException, GoneException } from '@nestjs/common';
import { GetSignatureByTokenQuery } from './get-signature-by-token.query';
import {
  ISignatureRequestRepository,
  SIGNATURE_REQUEST_REPOSITORY,
  IInspectionRepository,
  INSPECTION_REPOSITORY,
  IPropertyRepository,
  PROPERTY_REPOSITORY,
} from '../../../domain/repositories';
import { InspectionId, PropertyId } from '../../../domain/identifiers';
import { SignatureRequestStatus } from '@inventory-poc/shared-kernel';
import {
  IStorageService,
  STORAGE_SERVICE,
} from '../../../infrastructure/services/storage';

export interface SignerStatusDto {
  name: string;
  email: string;
  role: string;
  status: string;
  signedAt?: Date;
}

export interface SignatureByTokenDto {
  signatureRequestId: string;
  inspectionId: string;
  signerName: string;
  signerEmail: string;
  signerStatus: string;
  propertyAddress: string;
  inspectionType: string;
  inspectionDate: Date | null;
  pdfViewUrl: string;
  status: SignatureRequestStatus;
  allSignersStatus: SignerStatusDto[];
}

@QueryHandler(GetSignatureByTokenQuery)
export class GetSignatureByTokenHandler
  implements IQueryHandler<GetSignatureByTokenQuery, SignatureByTokenDto>
{
  constructor(
    @Inject(SIGNATURE_REQUEST_REPOSITORY)
    private readonly signatureRequestRepository: ISignatureRequestRepository,
    @Inject(INSPECTION_REPOSITORY)
    private readonly inspectionRepository: IInspectionRepository,
    @Inject(PROPERTY_REPOSITORY)
    private readonly propertyRepository: IPropertyRepository,
    @Inject(STORAGE_SERVICE)
    private readonly storageService: IStorageService,
  ) {}

  async execute(query: GetSignatureByTokenQuery): Promise<SignatureByTokenDto> {
    // 1. Load by token
    const signatureRequest = await this.signatureRequestRepository.findByToken(query.token);
    if (!signatureRequest) {
      throw new NotFoundException(`No signature request found for token ${query.token}`);
    }

    // 2. Check expiration (HTTP 410 Gone)
    if (signatureRequest.isExpired()) {
      throw new GoneException('This signature link has expired');
    }

    // 3. Find the specific signer for this token
    const signer = signatureRequest.getSignerByToken(query.token);
    if (!signer) {
      throw new NotFoundException(`No signer found for token ${query.token}`);
    }

    // 4. Load inspection
    const inspectionId = InspectionId.fromString(signatureRequest.inspectionId.value);
    const inspection = await this.inspectionRepository.findById(inspectionId);

    const inspectionType = inspection?.type ?? 'UNKNOWN';
    const inspectionDate = inspection?.scheduledDate ?? null;

    // 5. Load property for address
    let propertyAddress = signatureRequest.inspectionId.value;
    if (inspection) {
      const property = await this.propertyRepository.findById(
        PropertyId.fromString(inspection.propertyId.value),
      );
      if (property) {
        propertyAddress = property.address.format();
      }
    }

    // 6. Generate a signed URL (1 hour) for PDF viewing
    const pdfViewUrl = await this.storageService.getSignedUrl(
      signatureRequest.pdfStorageKey,
      3600,
    );

    // 7. Build allSignersStatus
    const allSignersStatus: SignerStatusDto[] = [];

    // Agent entry
    if (signatureRequest.agentProof) {
      allSignersStatus.push({
        name: signatureRequest.agentProof.signerName,
        email: signatureRequest.agentProof.signerEmail,
        role: 'AGENT',
        status: 'SIGNED',
        signedAt: signatureRequest.agentProof.signedAt,
      });
    }

    // Tenants
    for (const s of signatureRequest.signers) {
      allSignersStatus.push({
        name: s.name,
        email: s.email,
        role: 'TENANT',
        status: s.status,
        signedAt: s.proof?.signedAt,
      });
    }

    return {
      signatureRequestId: signatureRequest.id.value,
      inspectionId: signatureRequest.inspectionId.value,
      signerName: signer.name,
      signerEmail: signer.email,
      signerStatus: signer.status,
      propertyAddress,
      inspectionType,
      inspectionDate,
      pdfViewUrl,
      status: signatureRequest.status,
      allSignersStatus,
    };
  }
}
