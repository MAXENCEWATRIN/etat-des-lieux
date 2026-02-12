export interface RoomDescription {
  id: string;
  inspectionId: string;
  roomId: string;
  roomName: string;
  rawTranscription: string;
  improvedTranscription: string | null;
  audioDurationSeconds: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRoomDescriptionResponse {
  id: string;
  rawTranscription: string;
  improvedTranscription: string | null;
}

export interface UpdateRoomDescriptionInput {
  improvedTranscription: string | null;
}
