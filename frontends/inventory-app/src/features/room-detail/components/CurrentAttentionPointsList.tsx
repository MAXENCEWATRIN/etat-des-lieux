import { useNavigate } from 'react-router-dom';
import { ChevronRight, AlertTriangle, Package, Sparkles, HelpCircle } from 'lucide-react';
import { Badge } from '@shared/components/ui';
import type { RoomAttentionPoint } from '@shared/types';

interface CurrentAttentionPointsListProps {
  points: RoomAttentionPoint[];
}

function getCategoryIcon(category: string) {
  switch (category) {
    case 'DEGRADATION':
      return AlertTriangle;
    case 'EQUIPMENT':
      return Package;
    case 'CLEANLINESS':
      return Sparkles;
    default:
      return HelpCircle;
  }
}

function getCategoryLabel(category: string): string {
  switch (category) {
    case 'DEGRADATION':
      return 'Degradation';
    case 'EQUIPMENT':
      return 'Equipement';
    case 'CLEANLINESS':
      return 'Proprete';
    default:
      return category;
  }
}

function getStatusVariant(status: string): 'destructive' | 'warning' | 'success' | 'secondary' {
  switch (status) {
    case 'OPEN':
    case 'WORSENED':
      return 'destructive';
    case 'STABLE':
      return 'warning';
    case 'IMPROVED':
      return 'success';
    default:
      return 'secondary';
  }
}

export function CurrentAttentionPointsList({ points }: CurrentAttentionPointsListProps) {
  const navigate = useNavigate();

  if (points.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-2">
        Aucun point d'attention pour cette inspection.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {points.map((point) => {
        const Icon = getCategoryIcon(point.category);
        return (
          <button
            key={point.id}
            className="w-full text-left rounded-lg border bg-card p-3 flex items-center gap-3 hover:bg-muted/50 transition-colors"
            onClick={() => navigate(`/attention-points/${point.id}/review`)}
          >
            <Icon className="h-4 w-4 text-muted-foreground flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                {getCategoryLabel(point.category)}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {point.currentDescription}
              </p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Badge variant={getStatusVariant(point.currentStatus)} className="text-xs">
                {point.currentStatus}
              </Badge>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </div>
          </button>
        );
      })}
    </div>
  );
}
