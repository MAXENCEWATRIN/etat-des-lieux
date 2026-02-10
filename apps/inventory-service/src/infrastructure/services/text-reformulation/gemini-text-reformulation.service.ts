import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ITextReformulationService,
  ReformulationResult,
  ReformulationContext,
} from './text-reformulation.interface';
import { buildReformulationPrompt } from './text-reformulation.prompt';

@Injectable()
export class GeminiTextReformulationService implements ITextReformulationService {
  private readonly logger = new Logger(GeminiTextReformulationService.name);
  private readonly apiKey: string;
  private readonly model: string;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('GOOGLE_API_KEY');
    if (!apiKey) {
      throw new Error('GOOGLE_API_KEY is required for Gemini text reformulation service');
    }
    this.apiKey = apiKey;
    this.model = this.configService.get<string>('LLM_MODEL', 'gemini-2.0-flash');
  }

  async reformulate(rawText: string, context?: ReformulationContext): Promise<ReformulationResult> {
    this.logger.debug(`Gemini reformulation with model ${this.model}`);

    const { systemPrompt, userPrompt } = buildReformulationPrompt(rawText, context);

    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`;

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: userPrompt }],
          },
        ],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 1024,
        },
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Gemini API error: ${response.status} - ${error}`);
    }

    const result = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
      usageMetadata?: { totalTokenCount?: number };
    };

    const reformulatedText = result.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!reformulatedText) {
      throw new Error('Gemini returned empty response');
    }

    return {
      text: reformulatedText,
      provider: `gemini/${this.model}`,
      tokensUsed: result.usageMetadata?.totalTokenCount,
    };
  }

  getProviderName(): string {
    return `gemini/${this.model}`;
  }
}
