export type SpeechToTextMode = 'mock' | 'whisper';

export interface AppConfig {
  speechToTextMode: SpeechToTextMode;
  llmEnabled: boolean;
}
