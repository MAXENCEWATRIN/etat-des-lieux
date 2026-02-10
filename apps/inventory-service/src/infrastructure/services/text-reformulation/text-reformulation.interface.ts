export interface ReformulationResult {
  text: string;
  provider: string;
  tokensUsed?: number;
}

export interface ReformulationContext {
  roomName?: string;
  category?: string;
  inspectionType?: string;
}

export interface ITextReformulationService {
  /**
   * Reformulate raw text into a professional, structured inspection report format.
   * @param rawText - The raw text from STT or manual input
   * @param context - Optional context about the room, category, etc.
   * @returns Reformulated text with provider info
   */
  reformulate(rawText: string, context?: ReformulationContext): Promise<ReformulationResult>;

  /**
   * Get the provider name for logging/debugging
   */
  getProviderName(): string;
}

export const TEXT_REFORMULATION_SERVICE = Symbol('ITextReformulationService');
