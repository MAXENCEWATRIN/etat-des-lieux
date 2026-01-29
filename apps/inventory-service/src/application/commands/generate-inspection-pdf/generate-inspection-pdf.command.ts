export class GenerateInspectionPdfCommand {
  constructor(
    public readonly inspectionId: string,
    public readonly includePhotos: boolean = true,
  ) {}
}
