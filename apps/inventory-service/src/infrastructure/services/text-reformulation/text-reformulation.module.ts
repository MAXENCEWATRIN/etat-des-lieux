import { Module, Global, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TEXT_REFORMULATION_SERVICE } from './text-reformulation.interface';
import { MockTextReformulationService } from './mock-text-reformulation.service';
import { OpenAITextReformulationService } from './openai-text-reformulation.service';
import { AnthropicTextReformulationService } from './anthropic-text-reformulation.service';
import { GeminiTextReformulationService } from './gemini-text-reformulation.service';

const logger = new Logger('TextReformulationModule');

@Global()
@Module({
  providers: [
    {
      provide: TEXT_REFORMULATION_SERVICE,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const enabled = configService.get<string>('LLM_ENABLED', 'false') === 'true';

        if (!enabled) {
          logger.log('LLM reformulation disabled, using mock service');
          return new MockTextReformulationService();
        }

        const provider = configService.get<string>('LLM_PROVIDER', 'openai');
        const model = configService.get<string>('LLM_MODEL');

        switch (provider) {
          case 'anthropic':
            logger.log(`Using Anthropic text reformulation (model: ${model ?? 'default'})`);
            return new AnthropicTextReformulationService(configService);
          case 'gemini':
            logger.log(`Using Gemini text reformulation (model: ${model ?? 'default'})`);
            return new GeminiTextReformulationService(configService);
          case 'openai':
          default:
            logger.log(`Using OpenAI text reformulation (model: ${model ?? 'default'})`);
            return new OpenAITextReformulationService(configService);
        }
      },
    },
  ],
  exports: [TEXT_REFORMULATION_SERVICE],
})
export class TextReformulationModule {}
