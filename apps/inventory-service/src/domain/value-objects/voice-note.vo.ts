import { ValueObject, ValidationException } from '@inventory-poc/ddd-building-blocks';

interface VoiceNoteProps extends Record<string, unknown> {
  rawTranscription: string;
  improvedTranscription: string | null;
  audioDurationSeconds: number | null;
}

export class VoiceNote extends ValueObject<VoiceNoteProps> {
  private constructor(props: VoiceNoteProps) {
    super(props);
  }

  static create(
    rawTranscription: string,
    improvedTranscription: string | null = null,
    audioDurationSeconds: number | null = null,
  ): VoiceNote {
    VoiceNote.validate(rawTranscription, audioDurationSeconds);

    return new VoiceNote({
      rawTranscription: rawTranscription.trim(),
      improvedTranscription: improvedTranscription?.trim() ?? null,
      audioDurationSeconds,
    });
  }

  static createFromText(textInput: string): VoiceNote {
    return VoiceNote.create(textInput, textInput, null);
  }

  private static validate(
    rawTranscription: string,
    audioDurationSeconds: number | null,
  ): void {
    const errors: string[] = [];

    if (!rawTranscription || rawTranscription.trim().length === 0) {
      errors.push('Raw transcription is required');
    }

    if (audioDurationSeconds !== null && audioDurationSeconds < 0) {
      errors.push('Audio duration must be positive');
    }

    if (errors.length > 0) {
      throw new ValidationException(`Invalid voice note: ${errors.join(', ')}`);
    }
  }

  get rawTranscription(): string {
    return this.props.rawTranscription;
  }

  get improvedTranscription(): string | null {
    return this.props.improvedTranscription;
  }

  get audioDurationSeconds(): number | null {
    return this.props.audioDurationSeconds;
  }

  get displayTranscription(): string {
    return this.props.improvedTranscription ?? this.props.rawTranscription;
  }

  withImprovedTranscription(improved: string): VoiceNote {
    return VoiceNote.create(
      this.props.rawTranscription,
      improved,
      this.props.audioDurationSeconds,
    );
  }
}
