export interface SignatureRequestEmailData {
  signerName: string;
  signerEmail: string;
  inspectionAddress: string;
  inspectionDate: Date | null;
  signatureToken: string;
  signaturePageUrl: string;
  expiresAt: Date;
}

export interface SignatureConfirmationEmailData {
  signerName: string;
  signerEmail: string;
  inspectionAddress: string;
  signedAt: Date;
  signedPdfUrl?: string;
}

export interface IEmailService {
  sendSignatureRequest(data: SignatureRequestEmailData): Promise<void>;
  sendSignatureConfirmation(data: SignatureConfirmationEmailData): Promise<void>;
}

export const EMAIL_SERVICE = Symbol('IEmailService');
