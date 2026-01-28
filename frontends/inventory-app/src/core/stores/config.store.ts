import { create } from 'zustand';
import type { SpeechToTextMode } from '@shared/types/config.types';

interface ConfigState {
  speechToTextMode: SpeechToTextMode;
  llmEnabled: boolean;
  isLoaded: boolean;
  setSpeechToTextMode: (mode: SpeechToTextMode) => void;
  setLlmEnabled: (enabled: boolean) => void;
  setConfig: (config: { speechToTextMode: SpeechToTextMode; llmEnabled: boolean }) => void;
}

export const useConfigStore = create<ConfigState>((set) => ({
  speechToTextMode: 'mock',
  llmEnabled: false,
  isLoaded: false,
  setSpeechToTextMode: (mode) => set({ speechToTextMode: mode }),
  setLlmEnabled: (enabled) => set({ llmEnabled: enabled }),
  setConfig: (config) =>
    set({
      speechToTextMode: config.speechToTextMode,
      llmEnabled: config.llmEnabled,
      isLoaded: true,
    }),
}));
