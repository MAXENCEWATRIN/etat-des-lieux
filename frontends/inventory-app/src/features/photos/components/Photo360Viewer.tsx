import { useEffect, useRef, useState } from 'react';
import { X, ChevronLeft, ChevronRight, Maximize2, Minimize2 } from 'lucide-react';
import { Button } from '@shared/components/ui';
import type { Viewer } from '@photo-sphere-viewer/core';

interface Photo360ViewerProps {
  imageUrl: string;
  isOpen: boolean;
  onClose: () => void;
  allPhotos?: { id: string; url: string }[];
  currentIndex?: number;
  onNavigate?: (index: number) => void;
}

export function Photo360Viewer({
  imageUrl,
  isOpen,
  onClose,
  allPhotos = [],
  currentIndex = 0,
  onNavigate,
}: Photo360ViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<Viewer | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !imageUrl || !containerRef.current) return;

    setIsLoading(true);
    setError(null);

    const initViewer = async () => {
      try {
        // Dynamic import for code splitting
        const { Viewer } = await import('@photo-sphere-viewer/core');
        await import('@photo-sphere-viewer/core/index.css');

        if (!containerRef.current) return;

        const viewer = new Viewer({
          container: containerRef.current,
          panorama: imageUrl,
          navbar: ['zoom', 'move', 'fullscreen'],
          defaultZoomLvl: 50,
          mousewheel: true,
          touchmoveTwoFingers: true,
        });

        viewer.addEventListener('ready', () => {
          setIsLoading(false);
        });

        viewerRef.current = viewer;
      } catch {
        setError('Erreur lors du chargement du viewer');
        setIsLoading(false);
      }
    };

    initViewer();

    return () => {
      if (viewerRef.current) {
        viewerRef.current.destroy();
        viewerRef.current = null;
      }
    };
  }, [isOpen, imageUrl]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      switch (e.key) {
        case 'Escape':
          onClose();
          break;
        case 'ArrowLeft':
          if (allPhotos.length > 1 && onNavigate) {
            onNavigate((currentIndex - 1 + allPhotos.length) % allPhotos.length);
          }
          break;
        case 'ArrowRight':
          if (allPhotos.length > 1 && onNavigate) {
            onNavigate((currentIndex + 1) % allPhotos.length);
          }
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentIndex, allPhotos.length, onNavigate, onClose]);

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;

    if (!isFullscreen) {
      try {
        await containerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } catch {
        // Fullscreen not supported
      }
    } else {
      try {
        await document.exitFullscreen();
        setIsFullscreen(false);
      } catch {
        // Exit fullscreen failed
      }
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () =>
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black">
      {/* Header controls */}
      <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between p-4 bg-gradient-to-b from-black/50 to-transparent">
        <div className="text-white text-sm">
          {allPhotos.length > 1 && (
            <span>
              {currentIndex + 1} / {allPhotos.length}
            </span>
          )}
        </div>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleFullscreen}
            className="text-white hover:bg-white/20"
          >
            {isFullscreen ? (
              <Minimize2 className="h-5 w-5" />
            ) : (
              <Maximize2 className="h-5 w-5" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-white hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Viewer container */}
      <div ref={containerRef} className="w-full h-full" />

      {/* Loading indicator */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-white border-t-transparent" />
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-white text-center">
            <p className="text-lg">{error}</p>
            <Button
              variant="outline"
              onClick={onClose}
              className="mt-4 text-white border-white hover:bg-white/20"
            >
              Fermer
            </Button>
          </div>
        </div>
      )}

      {/* Navigation arrows */}
      {allPhotos.length > 1 && onNavigate && (
        <>
          <button
            onClick={() =>
              onNavigate((currentIndex - 1 + allPhotos.length) % allPhotos.length)
            }
            className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
          >
            <ChevronLeft className="h-8 w-8" />
          </button>
          <button
            onClick={() => onNavigate((currentIndex + 1) % allPhotos.length)}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
          >
            <ChevronRight className="h-8 w-8" />
          </button>
        </>
      )}
    </div>
  );
}
