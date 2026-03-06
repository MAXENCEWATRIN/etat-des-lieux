import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '@shared/components/ui';
import { FileText } from 'lucide-react';
import type { RoomStatus } from '@shared/types';

interface ConsolidationTextSectionProps {
  status: RoomStatus;
  consolidationText: string | null;
  enrichedConsolidationText: string | null;
}

export function ConsolidationTextSection({
  status,
  consolidationText,
  enrichedConsolidationText,
}: ConsolidationTextSectionProps) {
  const isFrozen = status === 'FROZEN';
  const displayText = isFrozen ? enrichedConsolidationText : consolidationText;

  if (!displayText) {
    return null;
  }

  return (
    <div className="rounded-lg border bg-muted/40 p-4">
      <Accordion type="single" collapsible defaultValue="consolidation">
        <AccordionItem value="consolidation" className="border-none">
          <AccordionTrigger className="py-0 hover:no-underline">
            <div className="flex items-center gap-2 text-sm font-medium">
              <FileText className="h-4 w-4 text-muted-foreground" />
              {isFrozen ? 'Synthese enrichie' : 'Synthese IA'}
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <p className="mt-3 text-sm italic text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {displayText}
            </p>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
