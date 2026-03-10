import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { GetSignatureStatusQuery } from './get-signature-status.query';
import {
  ISignatureRequestRepository,
  SIGNATURE_REQUEST_REPOSITORY,
} from '../../../domain/repositories';
import { SignatureRequestStatus, SignatureMode } from '@inventory-poc/shared-kernel';

export interface SignerSummaryDto {
  name: string;
  email: string;
  status: string;
  signedAt?: Date;
}

export interface ActiveSignatureRequestDto {
  id: string;
  status: SignatureRequestStatus;
  mode: SignatureMode;
  agentSigned: boolean;
  signers: SignerSummaryDto[];
  createdAt: Date;
  expiresAt: Date;
}

export interface SignatureStatusDto {
  activeRequest: ActiveSignatureRequestDto | null;
  history: ActiveSignatureRequestDto[];
}

@QueryHandler(GetSignatureStatusQuery)
export class GetSignatureStatusHandler
  implements IQueryHandler<GetSignatureStatusQuery, SignatureStatusDto>
{
  constructor(
    @Inject(SIGNATURE_REQUEST_REPOSITORY)
    private readonly signatureRequestRepository: ISignatureRequestRepository,
  ) {}

  async execute(query: GetSignatureStatusQuery): Promise<SignatureStatusDto> {
    const allRequests = await this.signatureRequestRepository.findByInspectionId(
      query.inspectionId,
    );

    const activeStatuses = new Set<SignatureRequestStatus>([
      SignatureRequestStatus.PENDING_AGENT,
      SignatureRequestStatus.AGENT_SIGNED,
      SignatureRequestStatus.PENDING_TENANTS,
      SignatureRequestStatus.PARTIALLY_SIGNED,
    ]);

    const mapped = allRequests.map((req) => ({
      id: req.id.value,
      status: req.status,
      mode: req.mode,
      agentSigned: req.agentProof !== null,
      signers: req.signers.map((s) => ({
        name: s.name,
        email: s.email,
        status: s.status,
        signedAt: s.proof?.signedAt,
      })),
      createdAt: req.createdAt,
      expiresAt: req.expiresAt,
    }));

    const activeRequest = mapped.find((r) => activeStatuses.has(r.status)) ?? null;
    const history = mapped.filter((r) => !activeStatuses.has(r.status));

    return {
      activeRequest,
      history,
    };
  }
}
