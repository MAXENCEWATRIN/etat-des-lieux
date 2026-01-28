import { Badge, type BadgeProps } from '@shared/components/ui/Badge';
import { PointStatus } from '@shared/types/enums';

interface AttentionPointStatusBadgeProps {
  status: PointStatus;
}

const statusConfig: Record<PointStatus, { label: string; variant: BadgeProps['variant'] }> = {
  [PointStatus.OPEN]: { label: 'Ouvert', variant: 'destructive' },
  [PointStatus.STABLE]: { label: 'Stable', variant: 'secondary' },
  [PointStatus.IMPROVED]: { label: 'Amélioré', variant: 'success' },
  [PointStatus.WORSENED]: { label: 'Dégradé', variant: 'warning' },
  [PointStatus.CLOSED]: { label: 'Fermé', variant: 'default' },
};

export function AttentionPointStatusBadge({ status }: AttentionPointStatusBadgeProps) {
  const config = statusConfig[status];

  return <Badge variant={config.variant}>{config.label}</Badge>;
}
