import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ILlmAgentService, AgentContext, AgentResult, AgentToolCall } from './llm-agent.interface';
import { AGENT_TOOLS, ROOM_CONSOLIDATION_TOOLS, OpenAIToolDefinition } from './llm-agent-tool-definitions';
import { buildAgentSystemPrompt, buildRoomConsolidationSystemPrompt } from './llm-agent.prompt';
import {
  RoomToolExecutor,
  AttentionPointToolExecutor,
  RoomDescriptionToolExecutor,
} from './tool-executors';
import { PointCategory } from '@inventory-poc/shared-kernel';

const VALID_CATEGORIES = Object.values(PointCategory);

interface OpenAIMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string | null;
  tool_calls?: OpenAIToolCall[];
  tool_call_id?: string;
}

interface OpenAIToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string;
  };
}

interface OpenAIResponse {
  choices: Array<{
    finish_reason: string;
    message: {
      role: string;
      content: string | null;
      tool_calls?: OpenAIToolCall[];
    };
  }>;
  usage?: {
    total_tokens?: number;
  };
}

@Injectable()
export class OpenAILlmAgentService implements ILlmAgentService {
  private readonly logger = new Logger(OpenAILlmAgentService.name);
  private readonly apiKey: string;
  private readonly model: string;
  private readonly apiUrl = 'https://api.openai.com/v1/chat/completions';
  private readonly maxIterations: number;

  constructor(
    private readonly configService: ConfigService,
    private readonly roomToolExecutor: RoomToolExecutor,
    private readonly attentionPointToolExecutor: AttentionPointToolExecutor,
    private readonly roomDescriptionToolExecutor: RoomDescriptionToolExecutor,
  ) {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY is required for OpenAI LLM agent service');
    }
    this.apiKey = apiKey;
    this.model = this.configService.get<string>('LLM_AGENT_MODEL', 'gpt-4o-mini');
    this.maxIterations = this.configService.get<number>('LLM_AGENT_MAX_ITERATIONS', 10);
  }

  async process(rawText: string, context: AgentContext): Promise<AgentResult> {
    const systemPrompt = buildAgentSystemPrompt(context);
    return this.runAgentLoop(rawText, systemPrompt, AGENT_TOOLS, context);
  }

  async consolidateRoom(rawText: string, context: AgentContext): Promise<AgentResult> {
    const systemPrompt = buildRoomConsolidationSystemPrompt(context);
    return this.runAgentLoop(rawText, systemPrompt, ROOM_CONSOLIDATION_TOOLS, context);
  }

  private async runAgentLoop(
    rawText: string,
    systemPrompt: string,
    tools: OpenAIToolDefinition[],
    context: AgentContext,
  ): Promise<AgentResult> {
    const messages: OpenAIMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: rawText },
    ];
    const allToolCalls: AgentToolCall[] = [];

    for (let i = 0; i < this.maxIterations; i++) {
      this.logger.debug(`Agent iteration ${i + 1}/${this.maxIterations}`);

      const response = await this.callOpenAI(messages, tools);
      const choice = response.choices[0];

      if (choice.finish_reason === 'tool_calls' && choice.message.tool_calls?.length) {
        messages.push({
          role: 'assistant',
          content: choice.message.content,
          tool_calls: choice.message.tool_calls,
        });

        for (const toolCall of choice.message.tool_calls) {
          const parsedArgs = this.parseToolArguments(toolCall.function.arguments);
          const result = await this.executeToolCall(toolCall.function.name, parsedArgs, context);

          allToolCalls.push({
            toolName: toolCall.function.name,
            arguments: parsedArgs,
            result,
          });

          messages.push({
            role: 'tool',
            tool_call_id: toolCall.id,
            content: JSON.stringify(result),
          });

          this.logger.debug(
            `Tool executed: ${toolCall.function.name} -> ${JSON.stringify(result)}`,
          );
        }
      } else {
        const reformulatedText = choice.message.content?.trim() ?? rawText;

        this.logger.log(
          `Agent completed in ${i + 1} iteration(s), ${allToolCalls.length} tool call(s), ` +
            `${response.usage?.total_tokens ?? 0} tokens`,
        );

        return {
          reformulatedText,
          toolCalls: allToolCalls,
          provider: `openai/${this.model}`,
          tokensUsed: response.usage?.total_tokens,
        };
      }
    }

    this.logger.warn(
      `Max agent iterations (${this.maxIterations}) reached without final message`,
    );
    return {
      reformulatedText: rawText,
      toolCalls: allToolCalls,
      provider: `openai/${this.model}`,
    };
  }

  private async callOpenAI(
    messages: OpenAIMessage[],
    tools: OpenAIToolDefinition[],
  ): Promise<OpenAIResponse> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30_000);

    try {
      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          messages,
          tools,
          tool_choice: 'auto',
          temperature: 0.2,
          max_tokens: 2048,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`OpenAI API error: ${response.status} - ${error}`);
      }

      const data = (await response.json()) as OpenAIResponse;

      if (!Array.isArray(data.choices) || data.choices.length === 0) {
        throw new Error('Unexpected OpenAI response: missing choices array');
      }

      return data;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  private parseToolArguments(rawArgs: string): Record<string, unknown> {
    try {
      return JSON.parse(rawArgs) as Record<string, unknown>;
    } catch {
      throw new Error(`Invalid tool arguments JSON: ${rawArgs.substring(0, 200)}`);
    }
  }

  private validateStringArg(args: Record<string, unknown>, field: string, toolName: string): string {
    const value = args[field];
    if (typeof value !== 'string' || !value.trim()) {
      throw new Error(`${toolName}: ${field} must be a non-empty string`);
    }
    return value;
  }

  private async executeToolCall(
    toolName: string,
    args: Record<string, unknown>,
    context: AgentContext,
  ): Promise<unknown> {
    try {
      switch (toolName) {
        case 'create_room': {
          const name = this.validateStringArg(args, 'name', toolName);
          return await this.roomToolExecutor.createRoom(
            context.inspectionId,
            name,
            args.orderIndex as number | undefined,
          );
        }

        case 'create_attention_point': {
          const roomName = this.validateStringArg(args, 'roomName', toolName);
          const description = this.validateStringArg(args, 'description', toolName);
          const rawCategory = this.validateStringArg(args, 'category', toolName);
          if (!VALID_CATEGORIES.includes(rawCategory as PointCategory)) {
            return {
              error: `Invalid category: ${rawCategory}. Valid values: ${VALID_CATEGORIES.join(', ')}`,
            };
          }
          return await this.attentionPointToolExecutor.createAttentionPoint(
            context.propertyId,
            roomName,
            rawCategory as PointCategory,
            description,
            context.inspectionId,
          );
        }

        case 'create_room_description': {
          const roomName = this.validateStringArg(args, 'roomName', toolName);
          const description = this.validateStringArg(args, 'description', toolName);
          return await this.roomDescriptionToolExecutor.createRoomDescription(
            context.inspectionId,
            roomName,
            description,
          );
        }

        case 'update_room_description': {
          const roomDescriptionId = this.validateStringArg(args, 'roomDescriptionId', toolName);
          const improvedTranscription = this.validateStringArg(args, 'improvedTranscription', toolName);
          return await this.roomDescriptionToolExecutor.updateRoomDescription(
            roomDescriptionId,
            improvedTranscription,
          );
        }

        default:
          this.logger.warn(`Unknown tool requested: ${toolName}`);
          return { error: `Unknown tool: ${toolName}` };
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.warn(`Tool ${toolName} failed: ${message}`);
      return { error: message };
    }
  }

  getProviderName(): string {
    return `openai/${this.model}`;
  }
}
