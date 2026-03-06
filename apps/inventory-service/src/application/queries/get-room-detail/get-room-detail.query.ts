export class GetRoomDetailQuery {
  constructor(
    public readonly inspectionId: string,
    public readonly roomId: string,
  ) {}
}
