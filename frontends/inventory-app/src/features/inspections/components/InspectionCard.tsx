import { Calendar, DoorOpen, ArrowRightLeft } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@shared/components/ui/Card';
import { Badge } from '@shared/components/ui/Badge';
import { InspectionStatusBadge } from './InspectionStatusBadge';
import { formatDate } from '@shared/utils/date';
import { InspectionType } from '@shared/types/enums';
import type { InspectionListItem } from '@shared/types/inspection.types';

interface InspectionCardProps {
  inspection: InspectionListItem;
  onClick?: () => void;
}

const typeConfig = {
  [InspectionType.ENTRY]: { label: "Entrée", icon: ArrowRightLeft },
  [InspectionType.EXIT]: { label: 'Sortie', icon: ArrowRightLeft },
};

export function InspectionCard({ inspection, onClick }: InspectionCardProps) {
  const { type, status, scheduledDate, roomCount, createdAt } = inspection;
  const typeInfo = typeConfig[type];

  return (
    <Card
      className={onClick ? 'cursor-pointer hover:shadow-md transition-shadow' : ''}
      onClick={onClick}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <Badge variant="outline">
              <typeInfo.icon className="h-3 w-3 mr-1" />
              {typeInfo.label}
            </Badge>
            <InspectionStatusBadge status={status} />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          <span>
            {scheduledDate
              ? `Prévu le ${formatDate(scheduledDate)}`
              : `Créé le ${formatDate(createdAt)}`}
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <DoorOpen className="h-4 w-4" />
          <span>
            {roomCount} pièce{roomCount > 1 ? 's' : ''}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
