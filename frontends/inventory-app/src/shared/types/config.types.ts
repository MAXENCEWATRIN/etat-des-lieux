export type SpeechToTextMode = 'mock' | 'whisper';
export type LlmProvider = 'openai' | 'anthropic' | 'gemini';

export interface AppConfig {
  speechToTextMode: SpeechToTextMode;
  llmEnabled: boolean;
  llmProvider?: LlmProvider;
  llmModel?: string;
}
