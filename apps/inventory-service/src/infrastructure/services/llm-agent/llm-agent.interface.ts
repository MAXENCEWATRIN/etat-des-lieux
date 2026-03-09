export const LLM_AGENT_SERVICE = Symbol('ILlmAgentService');

export interface AgentContext {
  inspectionId: string;
  propertyId: string;
  roomId?: string;
  roomName?: string;
  existingRooms: Array<{ id: string; name: string }>;
  availableNatures?: Array<{
    code: string;
    label: string;
    types: Array<{ code: string; label: string }>;
  }>;
  /** Expected furniture items for the room (furnished properties only) */
  furnitureItems?: Array<{
    itemLabel: string;
    categoryLabel: string;
    expectedQuantity: number;
  }>;
}

export interface AgentToolCall {
  toolName: string;
  arguments: Record<string, unknown>;
  result: unknown;
}

export interface ElementCandidate {
  tempId: string;
  roomName: string;
  natureCode: string;
  typeCode: string;
  condition: string;
  description: string;
}

export interface FurnitureCandidate {
  tempId: string;
  furnitureItemLabel: string;
  categoryCode: string;
  observedQuantity: number;
  condition: string;
  comment: string;
}

export interface AgentResult {
  reformulatedText: string;
  toolCalls: AgentToolCall[];
  provider: string;
  tokensUsed?: number;
  elementCandidates?: ElementCandidate[];
  furnitureCandidates?: FurnitureCandidate[];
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

  /**
   * Room consolidation dry-run: same as consolidateRoom but does NOT persist elements.
   * Returns element candidates for user review.
   */
  consolidateRoomDryRun(rawText: string, context: AgentContext): Promise<AgentResult>;

  getProviderName(): string;
}
