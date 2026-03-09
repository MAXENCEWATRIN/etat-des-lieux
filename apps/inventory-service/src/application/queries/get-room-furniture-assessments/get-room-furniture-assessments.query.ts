export class GetRoomFurnitureAssessmentsQuery {
  constructor(
    public readonly inspectionId: string,
    public readonly roomId: string,
  ) {}
}
