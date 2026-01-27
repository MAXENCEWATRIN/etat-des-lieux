export interface TranscriptionResult {
  text: string;
  confidence?: number;
  duration?: number;
}

export interface ISpeechToTextService {
  /**
   * Transcribe audio buffer or text input to text
   * @param input - Audio buffer (for Whisper) or text string (for Mock)
   * @returns Transcription result with text
   */
  transcribe(input: Buffer | string): Promise<TranscriptionResult>;

  /**
   * Get the provider name for logging/debugging
   */
  getProviderName(): string;
}

export const SPEECH_TO_TEXT_SERVICE = Symbol('ISpeechToTextService');
