export const LLM_AGENT_SERVICE = Symbol('ILlmAgentService');

export interface AgentContext {
  inspectionId: string;
  propertyId: string;
  roomId?: string;
  roomName?: string;
  existingRooms: Array<{ id: string; name: string }>;
}

export interface AgentToolCall {
  toolName: string;
  arguments: Record<string, unknown>;
  result: unknown;
}

export interface AgentResult {
  reformulatedText: string;
  toolCalls: AgentToolCall[];
  provider: string;
  tokensUsed?: number;
}

export interface ILlmAgentService {
  /**
   * Global mode: processes a full inspection audio dictation.
   * Can create rooms, attention points and room descriptions.
   */
  process(rawText: string, context: AgentContext): Promise<AgentResult>;

  /**
   * Room consolidation mode: processes transcriptions for a single room.
   * Only creates attention points, returns a consolidated summary text.
   */
  consolidateRoom(rawText: string, context: AgentContext): Promise<AgentResult>;

  getProviderName(): string;
}
