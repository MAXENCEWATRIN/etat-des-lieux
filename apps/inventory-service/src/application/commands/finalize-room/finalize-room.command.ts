export class FinalizeRoomCommand {
  constructor(
    public readonly inspectionId: string,
    public readonly roomId: string,
  ) {}
}
