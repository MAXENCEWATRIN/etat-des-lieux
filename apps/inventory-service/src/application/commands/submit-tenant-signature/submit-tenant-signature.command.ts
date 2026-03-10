export class SubmitTenantSignatureCommand {
  constructor(
    public readonly token: string,
    public readonly signatureImageData: string, // base64 PNG
    public readonly signerName: string,
    public readonly ipAddress: string,
    public readonly userAgent: string,
    public readonly reservations?: string,
  ) {}
}
