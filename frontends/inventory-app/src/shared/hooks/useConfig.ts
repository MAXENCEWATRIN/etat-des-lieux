import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { apiClient } from '@core/api/client';
import { useConfigStore } from '@core/stores/config.store';
import type { AppConfig } from '@shared/types/config.types';

async function fetchConfig(): Promise<AppConfig> {
  const response = await apiClient.get<AppConfig>('/config');
  return response.data;
}

export function useConfig() {
  const setConfig = useConfigStore((state) => state.setConfig);
  const isLoaded = useConfigStore((state) => state.isLoaded);

  const query = useQuery({
    queryKey: ['config'],
    queryFn: fetchConfig,
    staleTime: Infinity, // Config rarely changes
    enabled: !isLoaded,
  });

  useEffect(() => {
    if (query.data) {
      setConfig(query.data);
    }
  }, [query.data, setConfig]);

  return {
    ...query,
    speechToTextMode: useConfigStore((state) => state.speechToTextMode),
    llmEnabled: useConfigStore((state) => state.llmEnabled),
    isLoaded,
  };
}
