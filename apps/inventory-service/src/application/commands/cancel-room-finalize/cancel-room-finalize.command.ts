export class CancelRoomFinalizeCommand {
  constructor(
    public readonly inspectionId: string,
    public readonly roomId: string,
  ) {}
}
