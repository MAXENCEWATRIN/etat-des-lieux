import { Mic, Clock } from 'lucide-react';
import type { AudioSegment } from '@shared/types';

interface AudioSegmentListProps {
  segments: AudioSegment[];
}

function formatDuration(seconds: number | null): string {
  if (seconds === null) return '';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  if (mins > 0) {
    return `${mins}min ${secs}s`;
  }
  return `${secs}s`;
}

export function AudioSegmentList({ segments }: AudioSegmentListProps) {
  if (segments.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-2">
        Aucun enregistrement audio pour cette piece.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {segments.map((segment) => (
        <div
          key={segment.id}
          className="rounded-lg border bg-card p-3 space-y-2"
        >
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Mic className="h-3 w-3" />
              <span>Audio #{segment.orderIndex + 1}</span>
            </div>
            {segment.audioDurationSeconds !== null && (
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                <span>{formatDuration(segment.audioDurationSeconds)}</span>
              </div>
            )}
          </div>
          <p className="text-sm leading-relaxed text-foreground">
            {segment.rawTranscription}
          </p>
        </div>
      ))}
    </div>
  );
}
