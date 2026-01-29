import { useState, useCallback } from 'react';

interface Photo {
  id: string;
  url: string;
}

interface Photo360ViewerState {
  isOpen: boolean;
  photos: Photo[];
  currentIndex: number;
}

export function usePhoto360Viewer() {
  const [state, setState] = useState<Photo360ViewerState>({
    isOpen: false,
    photos: [],
    currentIndex: 0,
  });

  const open = useCallback((photos: Photo[], startIndex: number = 0) => {
    setState({
      isOpen: true,
      photos,
      currentIndex: startIndex,
    });
  }, []);

  const close = useCallback(() => {
    setState((s) => ({ ...s, isOpen: false }));
  }, []);

  const navigate = useCallback((index: number) => {
    setState((s) => ({
      ...s,
      currentIndex: Math.max(0, Math.min(index, s.photos.length - 1)),
    }));
  }, []);

  const next = useCallback(() => {
    setState((s) => ({
      ...s,
      currentIndex: (s.currentIndex + 1) % s.photos.length,
    }));
  }, []);

  const previous = useCallback(() => {
    setState((s) => ({
      ...s,
      currentIndex: (s.currentIndex - 1 + s.photos.length) % s.photos.length,
    }));
  }, []);

  return {
    ...state,
    currentPhoto: state.photos[state.currentIndex],
    open,
    close,
    navigate,
    next,
    previous,
    hasNext: state.photos.length > 1,
    hasPrevious: state.photos.length > 1,
  };
}
