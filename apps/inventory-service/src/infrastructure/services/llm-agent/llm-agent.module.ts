import { Module, Global, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LLM_AGENT_SERVICE } from './llm-agent.interface';
import { MockLlmAgentService } from './mock-llm-agent.service';
import { OpenAILlmAgentService } from './openai-llm-agent.service';
import {
  RoomToolExecutor,
  RoomDescriptionToolExecutor,
  ElementToolExecutor,
} from './tool-executors';

const logger = new Logger('LlmAgentModule');

@Global()
@Module({
  providers: [
    RoomToolExecutor,
    RoomDescriptionToolExecutor,
    ElementToolExecutor,
    {
      provide: LLM_AGENT_SERVICE,
      inject: [
        ConfigService,
        RoomToolExecutor,
        RoomDescriptionToolExecutor,
        ElementToolExecutor,
      ],
      useFactory: (
        configService: ConfigService,
        roomToolExecutor: RoomToolExecutor,
        roomDescriptionToolExecutor: RoomDescriptionToolExecutor,
        elementToolExecutor: ElementToolExecutor,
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
          roomDescriptionToolExecutor,
          elementToolExecutor,
        );
      },
    },
  ],
  exports: [LLM_AGENT_SERVICE],
})
export class LlmAgentModule {}
