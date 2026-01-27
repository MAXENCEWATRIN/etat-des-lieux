import { Injectable } from '@nestjs/common';
import { ISpeechToTextService, TranscriptionResult } from './speech-to-text.interface';

@Injectable()
export class MockSpeechToTextService implements ISpeechToTextService {
  async transcribe(input: Buffer | string): Promise<TranscriptionResult> {
    if (typeof input === 'string') {
      return {
        text: input.trim(),
        confidence: 1.0,
      };
    }

    // If buffer is provided in mock mode, return a placeholder
    return {
      text: '[Audio transcription not available in mock mode]',
      confidence: 0,
    };
  }

  getProviderName(): string {
    return 'mock';
  }
}
