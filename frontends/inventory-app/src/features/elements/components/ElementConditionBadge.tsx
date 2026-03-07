import { cn } from '@shared/utils/cn';
import { ElementConditionLabels } from '@shared/types/enums';
import type { ElementCondition } from '@shared/types/element.types';

interface ElementConditionBadgeProps {
  condition: ElementCondition;
  className?: string;
}

function getConditionClasses(condition: ElementCondition): string {
  switch (condition) {
    case 'BON':
      return 'bg-green-100 text-green-800';
    case 'USAGE':
      return 'bg-yellow-100 text-yellow-800';
    case 'DEGRADE':
      return 'bg-orange-100 text-orange-800';
    case 'HORS_SERVICE':
      return 'bg-red-100 text-red-800';
    case 'NON_VERIFIE':
      return 'bg-gray-100 text-gray-800';
  }
}

export function ElementConditionBadge({ condition, className }: ElementConditionBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
        getConditionClasses(condition),
        className
      )}
    >
      {ElementConditionLabels[condition] ?? condition}
    </span>
  );
}
