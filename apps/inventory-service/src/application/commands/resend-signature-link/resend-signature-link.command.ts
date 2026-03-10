export class ResendSignatureLinkCommand {
  constructor(
    public readonly inspectionId: string,
    public readonly signerEmail: string,
  ) {}
}
