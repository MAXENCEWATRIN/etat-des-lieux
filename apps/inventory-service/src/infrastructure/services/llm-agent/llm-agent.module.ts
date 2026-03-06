import { Module, Global, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LLM_AGENT_SERVICE } from './llm-agent.interface';
import { MockLlmAgentService } from './mock-llm-agent.service';
import { OpenAILlmAgentService } from './openai-llm-agent.service';
import {
  RoomToolExecutor,
  AttentionPointToolExecutor,
  RoomDescriptionToolExecutor,
} from './tool-executors';

const logger = new Logger('LlmAgentModule');

@Global()
@Module({
  providers: [
    RoomToolExecutor,
    AttentionPointToolExecutor,
    RoomDescriptionToolExecutor,
    {
      provide: LLM_AGENT_SERVICE,
      inject: [ConfigService, RoomToolExecutor, AttentionPointToolExecutor, RoomDescriptionToolExecutor],
      useFactory: (
        configService: ConfigService,
        roomToolExecutor: RoomToolExecutor,
        attentionPointToolExecutor: AttentionPointToolExecutor,
        roomDescriptionToolExecutor: RoomDescriptionToolExecutor,
      ) => {
        const enabled =
          configService.get<string>('LLM_AGENT_ENABLED', 'false') === 'true';

        if (!enabled) {
          logger.log('LLM agent disabled, using mock service');
          return new MockLlmAgentService();
        }

        const model = configService.get<string>('LLM_AGENT_MODEL', 'gpt-4o-mini');
        logger.log(`LLM agent enabled with OpenAI (model: ${model})`);

        return new OpenAILlmAgentService(
          configService,
          roomToolExecutor,
          attentionPointToolExecutor,
          roomDescriptionToolExecutor,
        );
      },
    },
  ],
  exports: [LLM_AGENT_SERVICE],
})
export class LlmAgentModule {}
