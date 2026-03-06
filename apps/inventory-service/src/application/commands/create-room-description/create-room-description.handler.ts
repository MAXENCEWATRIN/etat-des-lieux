import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { CreateRoomDescriptionCommand } from './create-room-description.command';
import {
  IInspectionRepository,
  INSPECTION_REPOSITORY,
  IRoomDescriptionRepository,
  ROOM_DESCRIPTION_REPOSITORY,
} from '../../../domain/repositories';
import { InspectionId, RoomId } from '../../../domain/identifiers';
import { RoomDescription } from '../../../domain/entities';
import { InspectionNotFoundException } from '../../../domain/exceptions';
import {
  ISpeechToTextService,
  SPEECH_TO_TEXT_SERVICE,
} from '../../../infrastructure/services/speech-to-text/speech-to-text.interface';

export interface CreateRoomDescriptionResult {
  id: string;
  rawTranscription: string;
  audioDurationSeconds: number | null;
  orderIndex: number;
}

@CommandHandler(CreateRoomDescriptionCommand)
export class CreateRoomDescriptionHandler
  implements ICommandHandler<CreateRoomDescriptionCommand, CreateRoomDescriptionResult>
{
  private readonly logger = new Logger(CreateRoomDescriptionHandler.name);

  constructor(
    @Inject(INSPECTION_REPOSITORY)
    private readonly inspectionRepository: IInspectionRepository,
    @Inject(SPEECH_TO_TEXT_SERVICE)
    private readonly speechToTextService: ISpeechToTextService,
    @Inject(ROOM_DESCRIPTION_REPOSITORY)
    private readonly roomDescriptionRepository: IRoomDescriptionRepository,
  ) {}

  async execute(command: CreateRoomDescriptionCommand): Promise<CreateRoomDescriptionResult> {
    const inspectionId = InspectionId.fromString(command.inspectionId);

    // Verify inspection exists
    const inspection = await this.inspectionRepository.findById(inspectionId);
    if (!inspection) {
      throw new InspectionNotFoundException(command.inspectionId);
    }

    // Transcribe audio (STT only - no LLM reformulation)
    const transcriptionResult = await this.speechToTextService.transcribe(command.audioBuffer);

    this.logger.log(
      `STT transcription complete for inspection ${command.inspectionId}, room ${command.roomId}: ` +
        `${transcriptionResult.text.length} chars` +
        (transcriptionResult.duration ? `, ${transcriptionResult.duration}s` : ''),
    );

    // Calculate orderIndex: count existing descriptions for this inspection + room
    const existingDescriptions = await this.roomDescriptionRepository.findByInspectionId(inspectionId);
    const roomDescriptions = existingDescriptions.filter(
      (d) => d.roomId.value === command.roomId,
    );
    const orderIndex = roomDescriptions.length;

    // Create entity with rawTranscription and computed orderIndex
    const roomDescription = RoomDescription.create(
      inspectionId,
      RoomId.fromString(command.roomId),
      command.roomName,
      transcriptionResult.text,
      orderIndex,
      transcriptionResult.duration ?? null,
    );

    // Persist
    await this.roomDescriptionRepository.save(roomDescription);

    this.logger.log(
      `RoomDescription saved: ${roomDescription.id.value} (orderIndex=${orderIndex})`,
    );

    return {
      id: roomDescription.id.value,
      rawTranscription: roomDescription.rawTranscription,
      audioDurationSeconds: roomDescription.audioDurationSeconds,
      orderIndex: roomDescription.orderIndex,
    };
  }
}
