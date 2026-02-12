export class UpdateRoomDescriptionCommand {
  constructor(
    public readonly roomDescriptionId: string,
    public readonly improvedTranscription: string | null,
  ) {}
}
