import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ILlmAgentService, AgentContext, AgentResult, AgentToolCall, ElementCandidate, FurnitureCandidate } from './llm-agent.interface';
import { AGENT_TOOLS, OpenAIToolDefinition, buildRoomConsolidationTools } from './llm-agent-tool-definitions';
import { buildAgentSystemPrompt, buildRoomConsolidationSystemPrompt } from './llm-agent.prompt';
import {
  RoomToolExecutor,
  RoomDescriptionToolExecutor,
  ElementToolExecutor,
} from './tool-executors';
import { ElementCondition } from '../../../domain/value-objects';

const VALID_CONDITIONS = Object.values(ElementCondition);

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
    private readonly roomDescriptionToolExecutor: RoomDescriptionToolExecutor,
    private readonly elementToolExecutor: ElementToolExecutor,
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
    const tools = buildRoomConsolidationTools(
      Array.isArray(context.furnitureItems) && context.furnitureItems.length > 0,
    );
    return this.runAgentLoop(rawText, systemPrompt, tools, context);
  }

  async consolidateRoomDryRun(rawText: string, context: AgentContext): Promise<AgentResult> {
    const systemPrompt = buildRoomConsolidationSystemPrompt(context);
    const tools = buildRoomConsolidationTools(
      Array.isArray(context.furnitureItems) && context.furnitureItems.length > 0,
    );
    return this.runAgentLoopDryRun(rawText, systemPrompt, tools, context);
  }

  private async runAgentLoopDryRun(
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
    const elementCandidates: ElementCandidate[] = [];
    const furnitureCandidates: FurnitureCandidate[] = [];
    let candidateCounter = 0;

    for (let i = 0; i < this.maxIterations; i++) {
      // Force tool usage on the first iteration so the LLM always attempts element extraction
      const toolChoice = i === 0 ? 'required' as const : 'auto' as const;
      this.logger.debug(`Agent dry-run iteration ${i + 1}/${this.maxIterations} (tool_choice=${toolChoice})`);

      const response = await this.callOpenAI(messages, tools, toolChoice);
      const choice = response.choices[0];

      this.logger.debug(
        `Agent dry-run response: finish_reason=${choice.finish_reason}, ` +
          `tool_calls=${choice.message.tool_calls?.length ?? 0}, ` +
          `content_length=${choice.message.content?.length ?? 0}`,
      );

      if (choice.message.tool_calls?.length) {
        messages.push({
          role: 'assistant',
          content: choice.message.content,
          tool_calls: choice.message.tool_calls,
        });

        for (const toolCall of choice.message.tool_calls) {
          const parsedArgs = this.parseToolArguments(toolCall.function.arguments);

          if (toolCall.function.name === 'create_element') {
            // Dry-run: capture as candidate, do NOT persist
            candidateCounter++;
            const tempId = `candidate-${candidateCounter}`;
            const roomName = typeof parsedArgs.roomName === 'string' ? parsedArgs.roomName : context.roomName ?? '';
            const natureCode = typeof parsedArgs.natureCode === 'string' ? parsedArgs.natureCode : 'AUTRE';
            const typeCode = typeof parsedArgs.typeCode === 'string' && parsedArgs.typeCode.trim()
              ? parsedArgs.typeCode
              : 'NON_CLASSE';
            const condition = typeof parsedArgs.condition === 'string' ? parsedArgs.condition : 'NON_VERIFIE';
            const description = typeof parsedArgs.description === 'string' ? parsedArgs.description : '';

            const candidate: ElementCandidate = {
              tempId,
              roomName,
              natureCode,
              typeCode,
              condition,
              description,
            };
            elementCandidates.push(candidate);

            // Return a fake success to the LLM so it continues
            const fakeResult = {
              elementId: tempId,
              roomName,
              natureCode,
              typeCode,
              condition,
              description,
            };

            allToolCalls.push({
              toolName: toolCall.function.name,
              arguments: parsedArgs,
              result: fakeResult,
            });

            messages.push({
              role: 'tool',
              tool_call_id: toolCall.id,
              content: JSON.stringify(fakeResult),
            });

            this.logger.debug(`Dry-run captured element candidate: ${tempId} [${natureCode}/${typeCode}]`);
          } else if (toolCall.function.name === 'create_furniture_assessment') {
            // Dry-run: capture as furniture candidate, do NOT persist
            candidateCounter++;
            const tempId = `furniture-candidate-${candidateCounter}`;
            const furnitureItemLabel = typeof parsedArgs.itemLabel === 'string' ? parsedArgs.itemLabel : '';
            const categoryCode = typeof parsedArgs.categoryCode === 'string' ? parsedArgs.categoryCode : '';
            const observedQuantity = typeof parsedArgs.observedQuantity === 'number' ? parsedArgs.observedQuantity : 0;
            const condition = typeof parsedArgs.condition === 'string' ? parsedArgs.condition : 'NON_VERIFIE';
            const comment = typeof parsedArgs.comment === 'string' ? parsedArgs.comment : '';

            const furnitureCandidate: FurnitureCandidate = {
              tempId,
              furnitureItemLabel,
              categoryCode,
              observedQuantity,
              condition,
              comment,
            };
            furnitureCandidates.push(furnitureCandidate);

            const fakeFurnitureResult = {
              assessmentId: tempId,
              furnitureItemLabel,
              categoryCode,
              observedQuantity,
              condition,
              comment,
            };

            allToolCalls.push({
              toolName: toolCall.function.name,
              arguments: parsedArgs,
              result: fakeFurnitureResult,
            });

            messages.push({
              role: 'tool',
              tool_call_id: toolCall.id,
              content: JSON.stringify(fakeFurnitureResult),
            });

            this.logger.debug(`Dry-run captured furniture candidate: ${tempId} [${categoryCode}] ${furnitureItemLabel}`);
          } else {
            // Other tools: execute normally (shouldn't happen in consolidation mode)
            const result = await this.executeToolCall(toolCall.function.name, parsedArgs, context);
            allToolCalls.push({ toolName: toolCall.function.name, arguments: parsedArgs, result });
            messages.push({ role: 'tool', tool_call_id: toolCall.id, content: JSON.stringify(result) });
          }
        }
      } else {
        const reformulatedText = choice.message.content?.trim() ?? rawText;
        const deduplicated = this.deduplicateCandidates(elementCandidates);

        this.logger.log(
          `Agent dry-run completed in ${i + 1} iteration(s), ${elementCandidates.length} raw element candidate(s), ` +
            `${deduplicated.length} after dedup, ${furnitureCandidates.length} furniture candidate(s), ` +
            `${response.usage?.total_tokens ?? 0} tokens`,
        );

        return {
          reformulatedText,
          toolCalls: allToolCalls,
          elementCandidates: deduplicated,
          furnitureCandidates,
          provider: `openai/${this.model}`,
          tokensUsed: response.usage?.total_tokens,
        };
      }
    }

    this.logger.warn(`Max agent iterations (${this.maxIterations}) reached in dry-run`);
    const deduplicated = this.deduplicateCandidates(elementCandidates);
    return {
      reformulatedText: rawText,
      toolCalls: allToolCalls,
      elementCandidates: deduplicated,
      furnitureCandidates,
      provider: `openai/${this.model}`,
    };
  }

  /**
   * Deduplicate element candidates by natureCode+typeCode+condition.
   * Keeps the first occurrence (which has the most complete description from the LLM's first pass).
   */
  private deduplicateCandidates(candidates: ElementCandidate[]): ElementCandidate[] {
    const seen = new Map<string, ElementCandidate>();
    for (const candidate of candidates) {
      const key = `${candidate.natureCode}|${candidate.typeCode}|${candidate.condition}`;
      if (!seen.has(key)) {
        seen.set(key, candidate);
      }
    }
    return Array.from(seen.values());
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

      if (choice.message.tool_calls?.length) {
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
    toolChoice: 'auto' | 'required' = 'auto',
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
          tool_choice: toolChoice,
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

        case 'create_element': {
          const roomName = this.validateStringArg(args, 'roomName', toolName);
          const natureCode = this.validateStringArg(args, 'natureCode', toolName);
          const description = this.validateStringArg(args, 'description', toolName);
          const rawCondition = this.validateStringArg(args, 'condition', toolName);
          const typeCode = typeof args.typeCode === 'string' && args.typeCode.trim()
            ? args.typeCode
            : undefined;

          if (!VALID_CONDITIONS.includes(rawCondition as ElementCondition)) {
            return {
              error: `Invalid condition: ${rawCondition}. Valid values: ${VALID_CONDITIONS.join(', ')}`,
            };
          }

          const elementContext = {
            inspectionId: context.inspectionId,
            roomId: context.roomId ?? '',
            rooms: context.existingRooms,
          };

          return await this.elementToolExecutor.createElement(
            roomName,
            natureCode,
            rawCondition as ElementCondition,
            description,
            elementContext,
            typeCode,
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
