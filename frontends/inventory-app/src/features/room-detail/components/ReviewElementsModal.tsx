import { useState, useMemo } from 'react';
import { AlertTriangle, Merge, Split, Trash2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Button,
  Label,
  Textarea,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@shared/components/ui';
import { ElementConditionLabels } from '@shared/types/enums';
import type { ElementCandidate, ExistingElementSummary, ApplyElementAction } from '@shared/types/room-detail.types';
import type { ElementCondition } from '@shared/types/element.types';

const CONDITIONS: ElementCondition[] = ['BON', 'USAGE', 'DEGRADE', 'HORS_SERVICE', 'NON_VERIFIE'];

interface ConflictPair {
  candidate: ElementCandidate;
  existing: ExistingElementSummary;
}

interface ReviewElementsModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidates: ElementCandidate[];
  existingElements: ExistingElementSummary[];
  consolidationText: string;
  onApply: (actions: ApplyElementAction[], consolidationText: string) => void;
  isApplying: boolean;
}

interface ReviewedCandidate {
  tempId: string;
  natureCode: string;
  typeCode: string;
  condition: string;
  description: string;
  removed: boolean;
}

interface ConflictResolution {
  candidateTempId: string;
  existingId: string;
  resolution: 'merge' | 'separate' | null;
  mergedDescription: string;
  mergedCondition: string;
}

export function ReviewElementsModal({
  isOpen,
  onClose,
  candidates,
  existingElements,
  consolidationText: initialConsolidationText,
  onApply,
  isApplying,
}: ReviewElementsModalProps) {
  // Detect conflicts: same natureCode + typeCode
  const { conflicts, newCandidates } = useMemo(() => {
    const conflictPairs: ConflictPair[] = [];
    const noConflict: ElementCandidate[] = [];

    for (const candidate of candidates) {
      const match = existingElements.find(
        (e) =>
          e.natureCode.toUpperCase() === candidate.natureCode.toUpperCase() &&
          e.typeCode.toUpperCase() === candidate.typeCode.toUpperCase(),
      );
      if (match) {
        conflictPairs.push({ candidate, existing: match });
      } else {
        noConflict.push(candidate);
      }
    }

    return { conflicts: conflictPairs, newCandidates: noConflict };
  }, [candidates, existingElements]);

  // State for new candidates (editable)
  const [reviewedCandidates, setReviewedCandidates] = useState<ReviewedCandidate[]>(() =>
    newCandidates.map((c) => ({
      tempId: c.tempId,
      natureCode: c.natureCode,
      typeCode: c.typeCode,
      condition: c.condition,
      description: c.description,
      removed: false,
    })),
  );

  // State for conflict resolutions
  const [conflictResolutions, setConflictResolutions] = useState<ConflictResolution[]>(() =>
    conflicts.map((c) => ({
      candidateTempId: c.candidate.tempId,
      existingId: c.existing.id,
      resolution: null,
      mergedDescription: `${c.existing.description}\n${c.candidate.description}`,
      mergedCondition: c.candidate.condition,
    })),
  );

  // State for consolidation text
  const [editedConsolidationText, setEditedConsolidationText] = useState(initialConsolidationText);

  const updateCandidate = (tempId: string, field: keyof ReviewedCandidate, value: string | boolean) => {
    setReviewedCandidates((prev) =>
      prev.map((c) => (c.tempId === tempId ? { ...c, [field]: value } : c)),
    );
  };

  const updateConflict = (candidateTempId: string, field: keyof ConflictResolution, value: string | null) => {
    setConflictResolutions((prev) =>
      prev.map((r) => (r.candidateTempId === candidateTempId ? { ...r, [field]: value } : r)),
    );
  };

  const allConflictsResolved = conflictResolutions.every((r) => r.resolution !== null);

  const handleApply = () => {
    const actions: ApplyElementAction[] = [];

    // Process conflict resolutions
    for (const resolution of conflictResolutions) {
      if (resolution.resolution === 'merge') {
        // Update existing element with merged info
        actions.push({
          action: 'update',
          elementId: resolution.existingId,
          condition: resolution.mergedCondition,
          description: resolution.mergedDescription,
        });
      }
      // 'separate': keep existing as-is, create the new one
      if (resolution.resolution === 'separate') {
        const conflict = conflicts.find((c) => c.candidate.tempId === resolution.candidateTempId);
        if (conflict) {
          actions.push({
            action: 'create',
            natureCode: conflict.candidate.natureCode,
            typeCode: conflict.candidate.typeCode,
            condition: conflict.candidate.condition,
            description: conflict.candidate.description,
          });
        }
      }
    }

    // Process new candidates
    for (const candidate of reviewedCandidates) {
      if (candidate.removed) continue;
      actions.push({
        action: 'create',
        natureCode: candidate.natureCode,
        typeCode: candidate.typeCode,
        condition: candidate.condition,
        description: candidate.description,
      });
    }

    onApply(actions, editedConsolidationText);
  };

  const activeCandidateCount = reviewedCandidates.filter((c) => !c.removed).length;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isApplying && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Review des elements detectes par l'IA</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Conflicts section */}
          {conflicts.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-amber-700">
                <AlertTriangle className="h-4 w-4" />
                <h3 className="text-sm font-semibold">
                  Conflits detectes ({conflicts.length})
                </h3>
              </div>
              <p className="text-xs text-muted-foreground">
                Ces elements correspondent a des elements deja crees manuellement. Choisissez de fusionner ou separer.
              </p>

              {conflicts.map((conflict, idx) => {
                const resolution = conflictResolutions[idx];
                return (
                  <div
                    key={conflict.candidate.tempId}
                    className="rounded-lg border-2 border-amber-200 bg-amber-50/50 p-4 space-y-3"
                  >
                    <div className="text-sm font-medium text-amber-800">
                      {conflict.existing.natureLabel} / {conflict.existing.typeLabel}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-md border border-border bg-card p-3">
                        <p className="text-xs font-medium text-muted-foreground mb-1">Existant (manuel)</p>
                        <p className="text-xs">{conflict.existing.description}</p>
                        <p className="text-xs mt-1 text-muted-foreground">
                          Etat: {ElementConditionLabels[conflict.existing.condition] ?? conflict.existing.condition}
                        </p>
                      </div>
                      <div className="rounded-md border border-border bg-card p-3">
                        <p className="text-xs font-medium text-muted-foreground mb-1">Propose par l'IA</p>
                        <p className="text-xs">{conflict.candidate.description}</p>
                        <p className="text-xs mt-1 text-muted-foreground">
                          Etat: {ElementConditionLabels[conflict.candidate.condition] ?? conflict.candidate.condition}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant={resolution.resolution === 'merge' ? 'default' : 'outline'}
                        onClick={() => updateConflict(conflict.candidate.tempId, 'resolution', 'merge')}
                        disabled={isApplying}
                      >
                        <Merge className="h-3 w-3 mr-1" />
                        Fusionner
                      </Button>
                      <Button
                        size="sm"
                        variant={resolution.resolution === 'separate' ? 'default' : 'outline'}
                        onClick={() => updateConflict(conflict.candidate.tempId, 'resolution', 'separate')}
                        disabled={isApplying}
                      >
                        <Split className="h-3 w-3 mr-1" />
                        Separer
                      </Button>
                    </div>

                    {resolution.resolution === 'merge' && (
                      <div className="space-y-2 pl-2 border-l-2 border-amber-300">
                        <Label className="text-xs">Description fusionnee</Label>
                        <Textarea
                          value={resolution.mergedDescription}
                          onChange={(e) =>
                            updateConflict(conflict.candidate.tempId, 'mergedDescription', e.target.value)
                          }
                          rows={3}
                          className="text-xs"
                          disabled={isApplying}
                        />
                        <div className="flex items-center gap-2">
                          <Label className="text-xs whitespace-nowrap">Etat</Label>
                          <Select
                            value={resolution.mergedCondition}
                            onValueChange={(v) =>
                              updateConflict(conflict.candidate.tempId, 'mergedCondition', v)
                            }
                            disabled={isApplying}
                          >
                            <SelectTrigger className="h-8 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {CONDITIONS.map((c) => (
                                <SelectItem key={c} value={c} className="text-xs">
                                  {ElementConditionLabels[c]}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* New candidates section */}
          {newCandidates.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold">
                Nouveaux elements ({activeCandidateCount})
              </h3>
              <p className="text-xs text-muted-foreground">
                Elements detectes par l'IA. Modifiez ou supprimez avant validation.
              </p>

              {reviewedCandidates.map((candidate) => {
                if (candidate.removed) return null;
                return (
                  <div
                    key={candidate.tempId}
                    className="rounded-lg border border-border bg-card p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono">
                          {candidate.natureCode}
                        </span>
                        <span className="text-xs text-muted-foreground">/</span>
                        <span className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono">
                          {candidate.typeCode}
                        </span>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                        onClick={() => updateCandidate(candidate.tempId, 'removed', true)}
                        disabled={isApplying}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>

                    <div className="flex items-center gap-2">
                      <Label className="text-xs whitespace-nowrap">Etat</Label>
                      <Select
                        value={candidate.condition}
                        onValueChange={(v) => updateCandidate(candidate.tempId, 'condition', v)}
                        disabled={isApplying}
                      >
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {CONDITIONS.map((c) => (
                            <SelectItem key={c} value={c} className="text-xs">
                              {ElementConditionLabels[c]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <Textarea
                      value={candidate.description}
                      onChange={(e) =>
                        updateCandidate(candidate.tempId, 'description', e.target.value)
                      }
                      rows={2}
                      className="text-xs"
                      disabled={isApplying}
                    />
                  </div>
                );
              })}
            </div>
          )}

          {candidates.length === 0 && (
            <p className="text-sm text-muted-foreground py-4 text-center">
              L'IA n'a detecte aucun element dans les enregistrements audio.
            </p>
          )}

          {/* Consolidation text */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold">Synthese</Label>
            <Textarea
              value={editedConsolidationText}
              onChange={(e) => setEditedConsolidationText(e.target.value)}
              rows={5}
              className="text-sm"
              disabled={isApplying}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isApplying}>
            Annuler
          </Button>
          <Button
            onClick={handleApply}
            disabled={isApplying || (conflicts.length > 0 && !allConflictsResolved)}
          >
            {isApplying ? 'Application...' : 'Valider et terminer'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
