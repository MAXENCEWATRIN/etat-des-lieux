import { useEffect, useRef } from 'react';

interface AudioWaveformProps {
  analyserNode: AnalyserNode | null;
  isRecording: boolean;
}

export function AudioWaveform({ analyserNode, isRecording }: AudioWaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    if (!canvasRef.current || !analyserNode || !isRecording) {
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLength = analyserNode.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      if (!isRecording) return;

      animationRef.current = requestAnimationFrame(draw);
      analyserNode.getByteFrequencyData(dataArray);

      // Clear canvas
      ctx.fillStyle = 'rgb(24, 24, 27)'; // bg-zinc-900
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw bars
      const barWidth = (canvas.width / bufferLength) * 2.5;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * canvas.height;

        // Gradient from primary to secondary color
        const hue = (i / bufferLength) * 30 + 200; // Blue to purple range
        ctx.fillStyle = `hsl(${hue}, 70%, 50%)`;

        ctx.fillRect(
          x,
          canvas.height - barHeight,
          barWidth,
          barHeight
        );

        x += barWidth + 1;
      }
    };

    draw();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [analyserNode, isRecording]);

  // Draw static bars when not recording
  useEffect(() => {
    if (!canvasRef.current || isRecording) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = 'rgb(24, 24, 27)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw static minimal bars
    const barCount = 50;
    const barWidth = canvas.width / barCount - 1;

    ctx.fillStyle = 'rgb(63, 63, 70)'; // text-zinc-700

    for (let i = 0; i < barCount; i++) {
      const barHeight = 2;
      ctx.fillRect(
        i * (barWidth + 1),
        canvas.height / 2 - barHeight / 2,
        barWidth,
        barHeight
      );
    }
  }, [isRecording]);

  return (
    <div className="w-full rounded-md overflow-hidden bg-zinc-900">
      <canvas
        ref={canvasRef}
        width={300}
        height={60}
        className="w-full h-[60px]"
      />
    </div>
  );
}
