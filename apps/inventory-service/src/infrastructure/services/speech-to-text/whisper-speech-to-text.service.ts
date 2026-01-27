import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ISpeechToTextService, TranscriptionResult } from './speech-to-text.interface';

@Injectable()
export class WhisperSpeechToTextService implements ISpeechToTextService {
  private readonly apiKey: string;
  private readonly apiUrl = 'https://api.openai.com/v1/audio/transcriptions';

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY is required for Whisper service');
    }
    this.apiKey = apiKey;
  }

  async transcribe(input: Buffer | string): Promise<TranscriptionResult> {
    if (typeof input === 'string') {
      // If text is provided, just return it (fallback behavior)
      return {
        text: input.trim(),
        confidence: 1.0,
      };
    }

    const formData = new FormData();
    const audioBlob = new Blob([input], { type: 'audio/webm' });
    formData.append('file', audioBlob, 'audio.webm');
    formData.append('model', 'whisper-1');
    formData.append('language', 'fr');
    formData.append('response_format', 'json');

    const response = await fetch(this.apiUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Whisper API error: ${response.status} - ${error}`);
    }

    const result = (await response.json()) as { text?: string; duration?: number };

    return {
      text: result.text?.trim() ?? '',
      duration: result.duration,
    };
  }

  getProviderName(): string {
    return 'whisper';
  }
}
