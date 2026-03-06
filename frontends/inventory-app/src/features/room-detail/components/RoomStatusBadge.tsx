import { Badge, type BadgeProps } from '@shared/components/ui/Badge';
import type { RoomStatus } from '@shared/types';

interface RoomStatusBadgeProps {
  status: RoomStatus;
}

const statusConfig: Record<RoomStatus, { label: string; variant: BadgeProps['variant'] }> = {
  OPEN: { label: 'En cours', variant: 'info' },
  AI_PROCESSING: { label: 'Traitement IA...', variant: 'warning' },
  REVIEWED: { label: 'A valider', variant: 'success' },
  FROZEN: { label: 'Figee', variant: 'secondary' },
};

export function RoomStatusBadge({ status }: RoomStatusBadgeProps) {
  const config = statusConfig[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
