export class GetElementsByRoomQuery {
  constructor(
    public readonly inspectionId: string,
    public readonly roomId: string,
  ) {}
}
