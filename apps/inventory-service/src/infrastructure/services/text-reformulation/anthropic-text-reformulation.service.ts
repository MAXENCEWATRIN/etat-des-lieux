import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ITextReformulationService,
  ReformulationResult,
  ReformulationContext,
} from './text-reformulation.interface';
import { buildReformulationPrompt } from './text-reformulation.prompt';

@Injectable()
export class AnthropicTextReformulationService implements ITextReformulationService {
  private readonly logger = new Logger(AnthropicTextReformulationService.name);
  private readonly apiKey: string;
  private readonly model: string;
  private readonly apiUrl = 'https://api.anthropic.com/v1/messages';

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('ANTHROPIC_API_KEY');
    if (!apiKey) {
      throw new Error('ANTHROPIC_API_KEY is required for Anthropic text reformulation service');
    }
    this.apiKey = apiKey;
    this.model = this.configService.get<string>('LLM_MODEL', 'claude-sonnet-4-5-20250929');
  }

  async reformulate(rawText: string, context?: ReformulationContext): Promise<ReformulationResult> {
    this.logger.debug(`Anthropic reformulation with model ${this.model}`);

    const { systemPrompt, userPrompt } = buildReformulationPrompt(rawText, context);

    const response = await fetch(this.apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: this.model,
        system: systemPrompt,
        messages: [
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.3,
        max_tokens: 1024,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Anthropic API error: ${response.status} - ${error}`);
    }

    const result = (await response.json()) as {
      content?: Array<{ type: string; text?: string }>;
      usage?: { input_tokens?: number; output_tokens?: number };
    };

    const textBlock = result.content?.find((c) => c.type === 'text');
    const reformulatedText = textBlock?.text?.trim();
    if (!reformulatedText) {
      throw new Error('Anthropic returned empty response');
    }

    const totalTokens = result.usage
      ? (result.usage.input_tokens ?? 0) + (result.usage.output_tokens ?? 0)
      : undefined;

    return {
      text: reformulatedText,
      provider: `anthropic/${this.model}`,
      tokensUsed: totalTokens,
    };
  }

  getProviderName(): string {
    return `anthropic/${this.model}`;
  }
}
