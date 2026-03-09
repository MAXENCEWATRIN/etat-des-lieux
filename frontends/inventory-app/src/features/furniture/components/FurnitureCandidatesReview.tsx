import { Package } from 'lucide-react';
import { Input } from '@shared/components/ui/Input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@shared/components/ui/Select';
import { cn } from '@shared/utils/cn';
import {
  FURNITURE_CONDITION_LABELS,
  FURNITURE_CATEGORY_MAP,
} from '@shared/constants/furniture-categories';
import type { FurnitureCandidate, PropertyFurnitureItem } from '@shared/types/furniture.types';

const CANDIDATE_CONDITIONS = [
  'BON',
  'USAGE',
  'DEGRADE',
  'HORS_SERVICE',
  'ABSENT',
  'NON_VERIFIE',
] as const;

interface FurnitureCandidatesReviewProps {
  candidates: FurnitureCandidate[];
  expectedItems?: PropertyFurnitureItem[];
  onCandidatesChange: (candidates: FurnitureCandidate[]) => void;
}

interface CandidateRowProps {
  candidate: FurnitureCandidate;
  included: boolean;
  onToggle: (included: boolean) => void;
  onChange: (updated: FurnitureCandidate) => void;
}

function CandidateRow({
  candidate,
  included,
  onToggle,
  onChange,
}: CandidateRowProps) {
  const categoryConfig = FURNITURE_CATEGORY_MAP[candidate.categoryCode];
  const CategoryIcon = categoryConfig?.Icon ?? Package;

  return (
    <div
      className={cn(
        'flex items-start gap-2.5 rounded-lg border px-3 py-2.5 transition-colors',
        included
          ? 'border-primary/40 bg-card'
          : 'border-border bg-muted/30 opacity-60',
      )}
    >
      <input
        type="checkbox"
        checked={included}
        onChange={(e) => onToggle(e.target.checked)}
        className="mt-0.5 h-4 w-4 rounded border-border cursor-pointer flex-shrink-0"
      />

      <div className="flex-1 min-w-0 space-y-1.5">
        <div className="flex items-center gap-1.5 flex-wrap">
          <CategoryIcon className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
          <Input
            value={candidate.furnitureItemLabel}
            onChange={(e) =>
              onChange({ ...candidate, furnitureItemLabel: e.target.value })
            }
            disabled={!included}
            className="h-7 text-sm font-medium flex-1 min-w-[120px]"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Quantity */}
          <div className="flex items-center gap-1">
            <span className="text-xs text-muted-foreground whitespace-nowrap">Qté :</span>
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                disabled={!included}
                onClick={() =>
                  onChange({
                    ...candidate,
                    observedQuantity: Math.max(0, candidate.observedQuantity - 1),
                  })
                }
                className="h-5 w-5 rounded border border-border bg-background text-xs font-bold hover:bg-muted flex items-center justify-center disabled:opacity-40"
              >
                -
              </button>
              <span className="w-5 text-center text-xs font-medium">
                {candidate.observedQuantity}
              </span>
              <button
                type="button"
                disabled={!included}
                onClick={() =>
                  onChange({
                    ...candidate,
                    observedQuantity: candidate.observedQuantity + 1,
                  })
                }
                className="h-5 w-5 rounded border border-border bg-background text-xs font-bold hover:bg-muted flex items-center justify-center disabled:opacity-40"
              >
                +
              </button>
            </div>
          </div>

          {/* Condition */}
          <Select
            value={candidate.condition}
            onValueChange={(v) => onChange({ ...candidate, condition: v })}
            disabled={!included}
          >
            <SelectTrigger className="h-7 w-[110px] text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CANDIDATE_CONDITIONS.map((c) => (
                <SelectItem key={c} value={c} className="text-xs">
                  {FURNITURE_CONDITION_LABELS[c] ?? c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {candidate.comment && (
          <p className="text-xs text-muted-foreground italic">{candidate.comment}</p>
        )}
      </div>
    </div>
  );
}

export function FurnitureCandidatesReview({
  candidates,
  expectedItems = [],
  onCandidatesChange,
}: FurnitureCandidatesReviewProps) {
  if (candidates.length === 0 && expectedItems.length === 0) {
    return null;
  }

  // Track included/excluded state via a Set of tempIds
  // We encode "excluded" by checking if candidate has a special marker
  // Since FurnitureCandidate doesn't have an `included` field, we manage it externally
  // We signal excluded candidates by setting observedQuantity to -1 (sentinel)
  // Better: we keep a local set — but this component is controlled (onCandidatesChange).
  // We'll use observedQuantity >= 0 as "included" signal and < 0 as excluded.
  // Actually let's use a cleaner approach: the parent passes all candidates,
  // and we filter on submit. We track inclusion as a derived state from
  // a separate flag we inject via a wrapper field.
  // For simplicity in this controlled component, we treat "excluded" as
  // observedQuantity === -1 as a sentinel value.

  const includedTempIds = new Set(
    candidates.filter((c) => c.observedQuantity >= 0).map((c) => c.tempId),
  );

  const handleToggle = (tempId: string, included: boolean) => {
    onCandidatesChange(
      candidates.map((c) => {
        if (c.tempId !== tempId) return c;
        return included
          ? { ...c, observedQuantity: Math.max(0, c.observedQuantity) }
          : { ...c, observedQuantity: -1 };
      }),
    );
  };

  const handleChange = (updated: FurnitureCandidate) => {
    onCandidatesChange(
      candidates.map((c) => (c.tempId === updated.tempId ? updated : c)),
    );
  };

  // Find expected items not covered by candidates
  const mentionedLabels = new Set(
    candidates.map((c) => c.furnitureItemLabel.toLowerCase().trim()),
  );
  const unmentionedItems = expectedItems.filter(
    (item) => !mentionedLabels.has(item.itemLabel.toLowerCase().trim()),
  );

  return (
    <div className="space-y-4">
      {candidates.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-semibold">Mobilier détecté</h4>
          <p className="text-xs text-muted-foreground">
            Cochez les objets à inclure dans l'inventaire. Modifiez les quantités et états si nécessaire.
          </p>
          <div className="space-y-1.5">
            {candidates.map((candidate) => (
              <CandidateRow
                key={candidate.tempId}
                candidate={candidate}
                included={includedTempIds.has(candidate.tempId)}
                onToggle={(included) => handleToggle(candidate.tempId, included)}
                onChange={handleChange}
              />
            ))}
          </div>
        </div>
      )}

      {unmentionedItems.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-muted-foreground">Non mentionnés</h4>
          <p className="text-xs text-muted-foreground">
            Ces objets attendus n'ont pas été détectés dans l'enregistrement.
          </p>
          <div className="space-y-1">
            {unmentionedItems.map((item) => {
              const categoryConfig = FURNITURE_CATEGORY_MAP[item.categoryCode];
              const CategoryIcon = categoryConfig?.Icon ?? Package;
              return (
                <div
                  key={item.id}
                  className="flex items-center gap-2 rounded-md border border-dashed border-border bg-muted/20 px-2.5 py-1.5 opacity-60"
                >
                  <CategoryIcon className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                  <span className="text-sm text-muted-foreground">{item.itemLabel}</span>
                  <span className="text-xs text-muted-foreground ml-auto">
                    att. {item.expectedQuantity}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
