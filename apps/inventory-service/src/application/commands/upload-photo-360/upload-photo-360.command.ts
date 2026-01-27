export class UploadPhoto360Command {
  constructor(
    public readonly inspectionId: string,
    public readonly roomId: string,
    public readonly fileBuffer: Buffer,
    public readonly contentType: string,
    public readonly originalFileName: string,
  ) {}
}
