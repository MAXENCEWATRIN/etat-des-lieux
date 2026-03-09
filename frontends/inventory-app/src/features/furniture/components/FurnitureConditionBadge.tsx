import { cn } from '@shared/utils/cn';
import {
  FURNITURE_CONDITION_LABELS,
  FURNITURE_CONDITION_COLORS,
} from '@shared/constants/furniture-categories';
import type { FurnitureCondition } from '@shared/types/furniture.types';

interface FurnitureConditionBadgeProps {
  condition: FurnitureCondition;
  className?: string;
}

export function FurnitureConditionBadge({
  condition,
  className,
}: FurnitureConditionBadgeProps) {
  const label = FURNITURE_CONDITION_LABELS[condition] ?? condition;
  const colorClass = FURNITURE_CONDITION_COLORS[condition] ?? 'bg-gray-100 text-gray-600';

  return (
    <span
      className={cn(
        'px-2 py-0.5 rounded-full text-xs font-medium',
        colorClass,
        className,
      )}
    >
      {label}
    </span>
  );
}
