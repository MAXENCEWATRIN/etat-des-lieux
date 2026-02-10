import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ITextReformulationService,
  ReformulationResult,
  ReformulationContext,
} from './text-reformulation.interface';
import { buildReformulationPrompt } from './text-reformulation.prompt';

@Injectable()
export class OpenAITextReformulationService implements ITextReformulationService {
  private readonly logger = new Logger(OpenAITextReformulationService.name);
  private readonly apiKey: string;
  private readonly model: string;
  private readonly apiUrl = 'https://api.openai.com/v1/chat/completions';

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY is required for OpenAI text reformulation service');
    }
    this.apiKey = apiKey;
    this.model = this.configService.get<string>('LLM_MODEL', 'gpt-4.1-mini');
  }

  async reformulate(rawText: string, context?: ReformulationContext): Promise<ReformulationResult> {
    this.logger.debug(`OpenAI reformulation with model ${this.model}`);

    const { systemPrompt, userPrompt } = buildReformulationPrompt(rawText, context);

    const response = await fetch(this.apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.3,
        max_tokens: 1024,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`OpenAI API error: ${response.status} - ${error}`);
    }

    const result = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
      usage?: { total_tokens?: number };
    };

    const reformulatedText = result.choices?.[0]?.message?.content?.trim();
    if (!reformulatedText) {
      throw new Error('OpenAI returned empty response');
    }

    return {
      text: reformulatedText,
      provider: `openai/${this.model}`,
      tokensUsed: result.usage?.total_tokens,
    };
  }

  getProviderName(): string {
    return `openai/${this.model}`;
  }
}
