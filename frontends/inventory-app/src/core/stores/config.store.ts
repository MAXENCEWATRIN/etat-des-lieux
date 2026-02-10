import { create } from 'zustand';
import type { SpeechToTextMode, LlmProvider } from '@shared/types/config.types';

interface ConfigState {
  speechToTextMode: SpeechToTextMode;
  llmEnabled: boolean;
  llmProvider?: LlmProvider;
  llmModel?: string;
  isLoaded: boolean;
  setSpeechToTextMode: (mode: SpeechToTextMode) => void;
  setLlmEnabled: (enabled: boolean) => void;
  setConfig: (config: {
    speechToTextMode: SpeechToTextMode;
    llmEnabled: boolean;
    llmProvider?: LlmProvider;
    llmModel?: string;
  }) => void;
}

export const useConfigStore = create<ConfigState>((set) => ({
  speechToTextMode: 'mock',
  llmEnabled: false,
  llmProvider: undefined,
  llmModel: undefined,
  isLoaded: false,
  setSpeechToTextMode: (mode) => set({ speechToTextMode: mode }),
  setLlmEnabled: (enabled) => set({ llmEnabled: enabled }),
  setConfig: (config) =>
    set({
      speechToTextMode: config.speechToTextMode,
      llmEnabled: config.llmEnabled,
      llmProvider: config.llmProvider,
      llmModel: config.llmModel,
      isLoaded: true,
    }),
}));
