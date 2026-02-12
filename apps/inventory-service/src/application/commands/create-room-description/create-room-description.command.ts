export class CreateRoomDescriptionCommand {
  constructor(
    public readonly inspectionId: string,
    public readonly roomId: string,
    public readonly roomName: string,
    public readonly audioBuffer: Buffer,
  ) {}
}
