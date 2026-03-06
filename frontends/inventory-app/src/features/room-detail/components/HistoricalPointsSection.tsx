import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '@shared/components/ui';
import { History } from 'lucide-react';
import type { HistoricalInspectionPoints } from '@shared/types';

interface HistoricalPointsSectionProps {
  historicalPoints: HistoricalInspectionPoints[];
}

function formatInspectionDate(dateString: string | null): string {
  if (!dateString) return "Date inconnue";
  try {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return dateString;
  }
}

function getInspectionTypeLabel(type: string): string {
  switch (type) {
    case 'ENTRY':
      return 'Entree';
    case 'EXIT':
      return 'Sortie';
    default:
      return type;
  }
}

export function HistoricalPointsSection({ historicalPoints }: HistoricalPointsSectionProps) {
  if (historicalPoints.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-2">
        Aucun historique disponible pour cette piece.
      </p>
    );
  }

  return (
    <Accordion type="multiple" className="space-y-2">
      {historicalPoints.map((inspection) => (
        <AccordionItem
          key={inspection.inspectionId}
          value={inspection.inspectionId}
          className="rounded-lg border bg-card px-3"
        >
          <AccordionTrigger className="hover:no-underline">
            <div className="flex items-center gap-2 text-sm">
              <History className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">
                Inspection du {formatInspectionDate(inspection.inspectionDate)}
              </span>
              <span className="text-muted-foreground">
                ({getInspectionTypeLabel(inspection.inspectionType)})
              </span>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            {inspection.points.length === 0 ? (
              <p className="text-sm text-muted-foreground pb-2">
                Aucun point d'attention pour cette inspection.
              </p>
            ) : (
              <ul className="space-y-2 pb-1">
                {inspection.points.map((point) => (
                  <li key={point.id} className="flex items-start gap-2 text-sm">
                    <span className="text-muted-foreground mt-0.5">•</span>
                    <div>
                      <span className="text-muted-foreground">
                        {point.category}
                      </span>
                      <span className="mx-1 text-muted-foreground">—</span>
                      <span>{point.currentDescription}</span>
                      <span className="ml-2 text-xs text-muted-foreground">
                        [{point.currentStatus}]
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
