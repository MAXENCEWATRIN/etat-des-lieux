import type { SignatureProof } from '../../../domain/entities/signature-request.entity';

export interface SignedPdfResult {
  buffer: Buffer;
  filename: string;
  size: number;
}

export interface ISignatureService {
  /**
   * Compute SHA-256 hash of a PDF buffer
   */
  computeHash(buffer: Buffer): string;

  /**
   * Append an attestation page to the original PDF with all signature proofs.
   * Returns a new PDF buffer with the attestation appended.
   */
  generateSignedPdf(originalPdf: Buffer, proofs: SignatureProof[]): Promise<SignedPdfResult>;
}

export const SIGNATURE_SERVICE = Symbol('ISignatureService');
