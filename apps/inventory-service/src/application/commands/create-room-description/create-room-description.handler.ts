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
import {
  ITextReformulationService,
  TEXT_REFORMULATION_SERVICE,
} from '../../../infrastructure/services/text-reformulation/text-reformulation.interface';

interface CreateRoomDescriptionResult {
  id: string;
  rawTranscription: string;
  improvedTranscription: string | null;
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
    @Inject(TEXT_REFORMULATION_SERVICE)
    private readonly textReformulationService: ITextReformulationService,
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

    // Transcribe audio
    const transcriptionResult = await this.speechToTextService.transcribe(command.audioBuffer);

    // Reformulate via LLM
    let improvedTranscription: string | null = null;
    try {
      const reformulation = await this.textReformulationService.reformulate(
        transcriptionResult.text,
        {
          roomName: command.roomName,
          category: 'ROOM_DESCRIPTION',
        },
      );
      improvedTranscription = reformulation.text;
      this.logger.debug(
        `Text reformulated by ${reformulation.provider}` +
          (reformulation.tokensUsed ? ` (${reformulation.tokensUsed} tokens)` : ''),
      );
    } catch (error) {
      this.logger.warn(
        `Text reformulation failed, keeping raw text: ${error instanceof Error ? error.message : error}`,
      );
    }

    // Create entity
    const roomDescription = RoomDescription.create(
      inspectionId,
      RoomId.fromString(command.roomId),
      command.roomName,
      transcriptionResult.text,
      improvedTranscription,
      transcriptionResult.duration ?? null,
    );

    // Persist
    await this.roomDescriptionRepository.save(roomDescription);

    return {
      id: roomDescription.id.value,
      rawTranscription: roomDescription.rawTranscription,
      improvedTranscription: roomDescription.improvedTranscription,
    };
  }
}
