import { Injectable, Logger } from '@nestjs/common';
import { ILlmAgentService, AgentContext, AgentResult } from './llm-agent.interface';

@Injectable()
export class MockLlmAgentService implements ILlmAgentService {
  private readonly logger = new Logger(MockLlmAgentService.name);

  async process(rawText: string, _context: AgentContext): Promise<AgentResult> {
    this.logger.debug(
      `Mock LLM agent passthrough for text: "${rawText.length > 50 ? `${rawText.substring(0, 50)}...` : rawText}"`,
    );

    return {
      reformulatedText: rawText.trim(),
      toolCalls: [],
      provider: 'mock',
    };
  }

  async consolidateRoom(rawText: string, context: AgentContext): Promise<AgentResult> {
    this.logger.debug(
      `Mock LLM agent consolidation for room "${context.roomName ?? 'unknown'}": ` +
        `"${rawText.length > 50 ? `${rawText.substring(0, 50)}...` : rawText}"`,
    );

    return {
      reformulatedText: rawText.trim(),
      toolCalls: [],
      provider: 'mock',
    };
  }

  async consolidateRoomDryRun(rawText: string, context: AgentContext): Promise<AgentResult> {
    this.logger.debug(
      `Mock LLM agent dry-run consolidation for room "${context.roomName ?? 'unknown'}"`,
    );

    return {
      reformulatedText: rawText.trim(),
      toolCalls: [],
      elementCandidates: [],
      provider: 'mock',
    };
  }

  getProviderName(): string {
    return 'mock';
  }
}
