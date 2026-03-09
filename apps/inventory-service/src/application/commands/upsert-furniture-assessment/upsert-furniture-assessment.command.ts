export class UpsertFurnitureAssessmentCommand {
  constructor(
    public readonly inspectionId: string,
    public readonly roomId: string,
    public readonly furnitureItemId: string,
    public readonly data: {
      observedQuantity: number;
      condition: string;
      comment?: string;
    },
  ) {}
}
