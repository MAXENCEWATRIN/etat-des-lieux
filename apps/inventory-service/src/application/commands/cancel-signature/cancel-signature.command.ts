export class CancelSignatureCommand {
  constructor(
    public readonly inspectionId: string,
    public readonly reason?: string,
  ) {}
}
