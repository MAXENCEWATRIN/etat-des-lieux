import { Badge, type BadgeProps } from '@shared/components/ui/Badge';
import { InspectionStatus } from '@shared/types/enums';

interface InspectionStatusBadgeProps {
  status: InspectionStatus;
}

const statusConfig: Record<InspectionStatus, { label: string; variant: BadgeProps['variant'] }> = {
  [InspectionStatus.DRAFT]: { label: 'Brouillon', variant: 'secondary' },
  [InspectionStatus.IN_PROGRESS]: { label: 'En cours', variant: 'info' },
  [InspectionStatus.COMPLETED]: { label: 'Terminé', variant: 'success' },
  [InspectionStatus.SIGNED]: { label: 'Signé', variant: 'default' },
};

export function InspectionStatusBadge({ status }: InspectionStatusBadgeProps) {
  const config = statusConfig[status];

  return <Badge variant={config.variant}>{config.label}</Badge>;
}
