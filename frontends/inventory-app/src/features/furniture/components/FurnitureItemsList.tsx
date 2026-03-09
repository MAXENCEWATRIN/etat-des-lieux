import { Package } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@shared/components/ui/Select';
import { LoadingSpinner } from '@shared/components/feedback/LoadingSpinner';
import { cn } from '@shared/utils/cn';
import {
  FURNITURE_CATEGORY_CONFIGS,
  FURNITURE_CATEGORY_MAP,
  FURNITURE_CONDITION_LABELS,
} from '@shared/constants/furniture-categories';
import type { FurnitureCondition, FurnitureAssessmentWithDetails, PropertyFurnitureItem } from '@shared/types/furniture.types';
import { useRoomFurnitureAssessments } from '../hooks/useRoomFurnitureAssessments';
import { useUpsertFurnitureAssessment } from '../hooks/useFurnitureMutations';
import { FurnitureConditionBadge } from './FurnitureConditionBadge';

const CONDITIONS: FurnitureCondition[] = [
  'BON',
  'USAGE',
  'DEGRADE',
  'HORS_SERVICE',
  'ABSENT',
  'NON_VERIFIE',
];

interface FurnitureItemsListProps {
  inspectionId: string;
  roomId: string;
  readonly?: boolean;
  expectedItems?: PropertyFurnitureItem[];
}

interface AssessmentRowProps {
  assessment: FurnitureAssessmentWithDetails;
  inspectionId: string;
  roomId: string;
  readonly: boolean;
}

function AssessmentRow({
  assessment,
  inspectionId,
  roomId,
  readonly,
}: AssessmentRowProps) {
  const upsert = useUpsertFurnitureAssessment();

  const handleConditionChange = (condition: FurnitureCondition) => {
    upsert.mutate({
      inspectionId,
      roomId,
      furnitureItemId: assessment.furnitureItemId,
      input: {
        observedQuantity: assessment.observedQuantity,
        condition,
      },
    });
  };

  const handleQuantityChange = (delta: number) => {
    const newQty = Math.max(0, assessment.observedQuantity + delta);
    upsert.mutate({
      inspectionId,
      roomId,
      furnitureItemId: assessment.furnitureItemId,
      input: {
        observedQuantity: newQty,
        condition: assessment.condition,
      },
    });
  };

  const quantityDiff = assessment.observedQuantity - assessment.expectedQuantity;
  const quantityClass =
    quantityDiff < 0
      ? 'text-red-600 font-semibold'
      : quantityDiff > 0
      ? 'text-orange-600 font-semibold'
      : 'text-foreground';

  return (
    <div
      className={cn(
        'flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-sm transition-colors',
        upsert.isPending ? 'opacity-60' : '',
        'border-border bg-card',
      )}
    >
      {/* Label */}
      <span className="flex-1 min-w-0 truncate">{assessment.itemLabel}</span>

      {/* Expected qty */}
      <span className="text-xs text-muted-foreground whitespace-nowrap">
        att.{' '}
        <span className="font-medium">{assessment.expectedQuantity}</span>
      </span>

      {/* Observed qty */}
      {readonly ? (
        <span className={cn('text-xs whitespace-nowrap', quantityClass)}>
          obs. {assessment.observedQuantity}
        </span>
      ) : (
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => handleQuantityChange(-1)}
            disabled={upsert.isPending}
            className="h-5 w-5 rounded border border-border bg-background text-xs font-bold hover:bg-muted flex items-center justify-center disabled:opacity-50"
          >
            -
          </button>
          <span className={cn('w-6 text-center text-xs', quantityClass)}>
            {assessment.observedQuantity}
          </span>
          <button
            type="button"
            onClick={() => handleQuantityChange(1)}
            disabled={upsert.isPending}
            className="h-5 w-5 rounded border border-border bg-background text-xs font-bold hover:bg-muted flex items-center justify-center disabled:opacity-50"
          >
            +
          </button>
        </div>
      )}

      {/* Condition */}
      {readonly ? (
        <FurnitureConditionBadge condition={assessment.condition} />
      ) : (
        <Select
          value={assessment.condition}
          onValueChange={(v) => handleConditionChange(v as FurnitureCondition)}
          disabled={upsert.isPending}
        >
          <SelectTrigger className="h-7 w-[110px] text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CONDITIONS.map((c) => (
              <SelectItem key={c} value={c} className="text-xs">
                {FURNITURE_CONDITION_LABELS[c] ?? c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {upsert.isPending && <LoadingSpinner size="sm" />}
    </div>
  );
}

export function FurnitureItemsList({
  inspectionId,
  roomId,
  readonly = false,
  expectedItems = [],
}: FurnitureItemsListProps) {
  const { data: assessments = [], isLoading } = useRoomFurnitureAssessments(
    inspectionId,
    roomId,
  );

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 py-2 text-sm text-muted-foreground">
        <LoadingSpinner size="sm" />
        Chargement du mobilier...
      </div>
    );
  }

  // Merge assessments with expected items that have no assessment yet
  const assessedItemIds = new Set(assessments.map((a) => a.furnitureItemId));
  const virtualAssessments: FurnitureAssessmentWithDetails[] = expectedItems
    .filter((item) => !assessedItemIds.has(item.id))
    .map((item) => ({
      id: `expected-${item.id}`,
      furnitureItemId: item.id,
      inspectionId,
      roomId,
      observedQuantity: item.expectedQuantity,
      condition: 'NON_VERIFIE' as FurnitureCondition,
      comment: null,
      categoryCode: item.categoryCode,
      categoryLabel: item.categoryLabel,
      itemCode: item.itemCode,
      itemLabel: item.itemLabel || item.customLabel || '',
      expectedQuantity: item.expectedQuantity,
    }));

  const allAssessments = [...assessments, ...virtualAssessments];

  if (allAssessments.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-2">
        Aucun objet mobilier configuré pour cette pièce.
      </p>
    );
  }

  // Group by categoryCode preserving FURNITURE_CATEGORY_CONFIGS order
  const grouped = new Map<string, FurnitureAssessmentWithDetails[]>();
  for (const assessment of allAssessments) {
    const key = assessment.categoryCode;
    const existing = grouped.get(key);
    if (existing) {
      existing.push(assessment);
    } else {
      grouped.set(key, [assessment]);
    }
  }

  // Order groups according to FURNITURE_CATEGORY_CONFIGS
  const orderedKeys = [
    ...FURNITURE_CATEGORY_CONFIGS.map((c) => c.code).filter((code) => grouped.has(code)),
    ...[...grouped.keys()].filter(
      (code) => !FURNITURE_CATEGORY_CONFIGS.find((c) => c.code === code),
    ),
  ];

  return (
    <div className="space-y-3">
      {orderedKeys.map((categoryCode) => {
        const items = grouped.get(categoryCode)!;
        const categoryConfig = FURNITURE_CATEGORY_MAP[categoryCode];
        const CategoryIcon = categoryConfig?.Icon ?? Package;
        const categoryLabel = categoryConfig?.label ?? items[0]?.categoryLabel ?? categoryCode;

        return (
          <div key={categoryCode} className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">
              <CategoryIcon className="h-3.5 w-3.5" />
              {categoryLabel}
            </div>
            <div className="space-y-1">
              {items.map((assessment) => (
                <AssessmentRow
                  key={assessment.id}
                  assessment={assessment}
                  inspectionId={inspectionId}
                  roomId={roomId}
                  readonly={readonly}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
