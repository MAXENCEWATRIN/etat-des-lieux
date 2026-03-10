import { SignatureRequest } from '../entities';

export interface ISignatureRequestRepository {
  findById(id: string): Promise<SignatureRequest | null>;
  findByToken(token: string): Promise<SignatureRequest | null>;
  findActiveByInspectionId(inspectionId: string): Promise<SignatureRequest | null>;
  findByInspectionId(inspectionId: string): Promise<SignatureRequest[]>;
  save(request: SignatureRequest): Promise<void>;
}

export const SIGNATURE_REQUEST_REPOSITORY = Symbol('ISignatureRequestRepository');
