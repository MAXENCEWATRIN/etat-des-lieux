import { SignatureMode } from '@inventory-poc/shared-kernel';

export class SendSignatureRequestCommand {
  constructor(
    public readonly inspectionId: string,
    public readonly signers: { email: string; name: string }[],
    public readonly mode: SignatureMode,
    public readonly agentSignature: {
      signatureImageData: string; // base64 PNG
      agentName: string;
      agentEmail: string;
      ipAddress: string;
      userAgent: string;
    },
  ) {}
}
