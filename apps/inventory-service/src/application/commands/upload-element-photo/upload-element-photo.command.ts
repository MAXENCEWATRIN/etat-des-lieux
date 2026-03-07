export class UploadElementPhotoCommand {
  constructor(
    public readonly elementId: string,
    public readonly fileBuffer: Buffer,
    public readonly contentType: string,
    public readonly originalFileName: string,
  ) {}
}
