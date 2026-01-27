export class AddRoomCommand {
  constructor(
    public readonly inspectionId: string,
    public readonly roomName: string,
    public readonly orderIndex?: number,
  ) {}
}
