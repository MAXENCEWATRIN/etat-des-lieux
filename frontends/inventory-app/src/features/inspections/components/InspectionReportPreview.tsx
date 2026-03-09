import { Building2, Calendar, FileText } from 'lucide-react';
import { Card, CardContent, Skeleton } from '@shared/components/ui';
import { useInspectionReport } from '../hooks';
import { ReportRoomSection } from './ReportRoomSection';

interface InspectionReportPreviewProps {
  inspectionId: string;
}

function getInspectionTypeLabel(type: string): string {
  switch (type) {
    case 'ENTRY':
      return "Etat des lieux d'entree";
    case 'EXIT':
      return 'Etat des lieux de sortie';
    default:
      return type;
  }
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return 'Non renseignee';
  return new Date(dateStr).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function ReportSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-6 w-48" />
      <Card>
        <CardContent className="pt-6 space-y-3">
          <Skeleton className="h-4 w-64" />
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-4 w-32" />
        </CardContent>
      </Card>
      <Card>
        <CardContent className="pt-6 space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-4/6" />
        </CardContent>
      </Card>
      {[1, 2, 3].map((i) => (
        <div key={i} className="space-y-3">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
      ))}
    </div>
  );
}

export function InspectionReportPreview({ inspectionId }: InspectionReportPreviewProps) {
  const { data: report, isLoading, error } = useInspectionReport(inspectionId);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Apercu du rapport</h2>
        <ReportSkeleton />
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Apercu du rapport</h2>
        <div className="rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          Impossible de charger le rapport. Veuillez rafraichir la page.
        </div>
      </div>
    );
  }

  const sortedRooms = [...report.rooms].sort((a, b) => a.orderIndex - b.orderIndex);

  return (
    <>
      {/* Print styles: hide navigation and header, show only report */}
      <style>{`
        @media print {
          body > * { display: none !important; }
          #inspection-report-print { display: block !important; }
          #inspection-report-print * { display: revert !important; }
          @page { margin: 2cm; }
        }
      `}</style>

      <div id="inspection-report-print" className="space-y-6">
        <h2 className="text-lg font-semibold print:text-xl">Apercu du rapport</h2>

        {/* Report header */}
        <Card className="print:border-gray-300 print:shadow-none">
          <CardContent className="pt-5">
            <dl className="space-y-2 text-sm">
              <div className="flex items-start gap-2">
                <Building2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground" />
                <div>
                  <dt className="font-medium text-foreground">Bien</dt>
                  <dd className="text-muted-foreground">{report.propertyAddress}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <FileText className="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground" />
                <div>
                  <dt className="font-medium text-foreground">Type</dt>
                  <dd className="text-muted-foreground">
                    {getInspectionTypeLabel(report.inspectionType)}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Calendar className="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground" />
                <div>
                  <dt className="font-medium text-foreground">Date</dt>
                  <dd className="text-muted-foreground">{formatDate(report.inspectionDate)}</dd>
                </div>
              </div>
            </dl>
          </CardContent>
        </Card>

        {/* Global AI summary */}
        {report.globalSummary && (
          <div className="rounded-md border-l-4 border-primary bg-primary/5 px-4 py-3 print:bg-emerald-50">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-primary">
              Synthese globale IA
            </p>
            <div className="text-sm leading-relaxed text-foreground space-y-3">
              {report.globalSummary
                .split(/\n\s*\n/)
                .filter((block) => block.trim())
                .map((block, blockIdx) => {
                  const lines = block.split('\n').filter((l) => l.trim());
                  const heading = lines[0]?.trim().endsWith(':') ? lines[0].trim() : null;
                  const bulletLines = heading ? lines.slice(1) : lines;
                  return (
                    <div key={blockIdx}>
                      {heading && (
                        <p className="font-semibold text-primary mb-1">{heading}</p>
                      )}
                      {bulletLines.length > 0 && (
                        <ul className="list-disc list-inside space-y-0.5">
                          {bulletLines.map((line, lineIdx) => (
                            <li key={lineIdx}>{line.replace(/^\s*-\s*/, '')}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* Separator */}
        <div className="border-t border-border print:border-gray-300" />

        {/* Rooms */}
        {sortedRooms.length === 0 ? (
          <p className="text-sm text-muted-foreground">Aucune piece dans ce rapport.</p>
        ) : (
          <div className="space-y-8">
            {sortedRooms.map((room) => (
              <ReportRoomSection key={room.id} room={room} />
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="border-t border-border pt-4 text-center text-xs text-muted-foreground print:border-gray-300">
          Rapport genere automatiquement — Apercu
        </div>
      </div>
    </>
  );
}
