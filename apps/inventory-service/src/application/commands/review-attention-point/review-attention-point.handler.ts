import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { ReviewAttentionPointCommand } from './review-attention-point.command';
import {
  IInspectionRepository,
  INSPECTION_REPOSITORY,
  IAttentionPointRepository,
  ATTENTION_POINT_REPOSITORY,
} from '../../../domain/repositories';
import { InspectionId, AttentionPointId, Photo360Id } from '../../../domain/identifiers';
import { VoiceNote } from '../../../domain/value-objects';
import {
  InspectionNotFoundException,
  AttentionPointNotFoundException,
} from '../../../domain/exceptions';
import {
  ISpeechToTextService,
  SPEECH_TO_TEXT_SERVICE,
} from '../../../infrastructure/services/speech-to-text/speech-to-text.interface';
import {
  ITextReformulationService,
  TEXT_REFORMULATION_SERVICE,
} from '../../../infrastructure/services/text-reformulation/text-reformulation.interface';

interface ReviewResult {
  reviewId: string;
  transcription: string;
  statusBefore: string;
  statusAfter: string;
}

@CommandHandler(ReviewAttentionPointCommand)
export class ReviewAttentionPointHandler
  implements ICommandHandler<ReviewAttentionPointCommand, ReviewResult>
{
  private readonly logger = new Logger(ReviewAttentionPointHandler.name);

  constructor(
    @Inject(INSPECTION_REPOSITORY)
    private readonly inspectionRepository: IInspectionRepository,
    @Inject(ATTENTION_POINT_REPOSITORY)
    private readonly attentionPointRepository: IAttentionPointRepository,
    @Inject(SPEECH_TO_TEXT_SERVICE)
    private readonly speechToTextService: ISpeechToTextService,
    @Inject(TEXT_REFORMULATION_SERVICE)
    private readonly textReformulationService: ITextReformulationService,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: ReviewAttentionPointCommand): Promise<ReviewResult> {
    const inspectionId = InspectionId.fromString(command.inspectionId);
    const attentionPointId = AttentionPointId.fromString(command.attentionPointId);

    // Retrieve inspection
    const inspection = await this.inspectionRepository.findById(inspectionId);
    if (!inspection) {
      throw new InspectionNotFoundException(command.inspectionId);
    }

    // Retrieve attention point
    const attentionPoint = await this.attentionPointRepository.findById(attentionPointId);
    if (!attentionPoint) {
      throw new AttentionPointNotFoundException(command.attentionPointId);
    }

    // Get transcription (via speech-to-text or direct text)
    const input = command.audioBuffer ?? command.textInput!;
    const transcriptionResult = await this.speechToTextService.transcribe(input);

    // Create voice note with raw transcription
    let voiceNote = VoiceNote.create(
      transcriptionResult.text,
      null,
      transcriptionResult.duration ?? null,
    );

    // Reformulate text via LLM agent
    try {
      const reformulation = await this.textReformulationService.reformulate(
        transcriptionResult.text,
        {
          roomName: attentionPoint.roomName,
          category: attentionPoint.category,
        },
      );
      voiceNote = voiceNote.withImprovedTranscription(reformulation.text);
      this.logger.debug(
        `Text reformulated by ${reformulation.provider}` +
          (reformulation.tokensUsed ? ` (${reformulation.tokensUsed} tokens)` : ''),
      );
    } catch (error) {
      this.logger.warn(
        `Text reformulation failed, keeping raw text: ${error instanceof Error ? error.message : error}`,
      );
    }

    // Convert photo IDs
    const photos360Ids = command.photos360Ids.map((id) => Photo360Id.fromString(id));

    // Perform review via aggregate
    const statusBefore = attentionPoint.currentStatus;
    inspection.reviewAttentionPoint(
      attentionPoint,
      voiceNote,
      command.newStatus,
      photos360Ids,
    );

    // Persist both
    await this.attentionPointRepository.save(attentionPoint);
    await this.inspectionRepository.save(inspection);

    // Get the latest review
    const reviews = attentionPoint.reviews;
    const latestReview = reviews[reviews.length - 1];

    // Publish events
    inspection.domainEvents.forEach((event) => this.eventBus.publish(event));

    return {
      reviewId: latestReview.id.value,
      transcription: voiceNote.displayTranscription,
      statusBefore,
      statusAfter: command.newStatus,
    };
  }
}
