export class FreezeRoomCommand {
  constructor(
    public readonly inspectionId: string,
    public readonly roomId: string,
  ) {}
}
