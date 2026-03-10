import { useRef, useEffect, useCallback } from 'react';
import SignaturePadLib from 'signature_pad';
import { Button } from '@shared/components/ui/Button';
import { RotateCcw } from 'lucide-react';

interface SignaturePadProps {
  onSignatureChange: (dataUrl: string | null) => void;
  height?: number;
  className?: string;
}

export function SignaturePad({
  onSignatureChange,
  height = 200,
  className = '',
}: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const padRef = useRef<SignaturePadLib | null>(null);

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !padRef.current) return;

    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    const data = padRef.current.toData();

    canvas.width = canvas.offsetWidth * ratio;
    canvas.height = canvas.offsetHeight * ratio;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(ratio, ratio);
    }

    padRef.current.clear();
    padRef.current.fromData(data);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const pad = new SignaturePadLib(canvas, {
      backgroundColor: 'rgb(255, 255, 255)',
      penColor: 'rgb(0, 0, 0)',
    });
    padRef.current = pad;

    const handleEnd = () => {
      if (pad.isEmpty()) {
        onSignatureChange(null);
      } else {
        onSignatureChange(pad.toDataURL('image/png'));
      }
    };

    pad.addEventListener('endStroke', handleEnd);

    resizeCanvas();

    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(canvas.parentElement ?? canvas);

    return () => {
      pad.removeEventListener('endStroke', handleEnd);
      pad.off();
      resizeObserver.disconnect();
    };
  }, [onSignatureChange, resizeCanvas]);

  const handleClear = () => {
    padRef.current?.clear();
    onSignatureChange(null);
  };

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <div
        className="border-2 border-dashed border-gray-300 rounded-lg bg-white overflow-hidden relative"
        style={{ height }}
      >
        <canvas
          ref={canvasRef}
          className="w-full h-full touch-none"
          style={{ display: 'block' }}
        />
        <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-xs text-gray-300 pointer-events-none select-none">
          Signez ici
        </span>
      </div>
      <div className="flex justify-end">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleClear}
        >
          <RotateCcw className="h-3 w-3 mr-1" />
          Effacer
        </Button>
      </div>
    </div>
  );
}
