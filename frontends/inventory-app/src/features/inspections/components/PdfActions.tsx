import { useState } from 'react';
import { FileText, Download, Loader2, ExternalLink } from 'lucide-react';
import { Button } from '@shared/components/ui/Button';
import { toast } from '@shared/components/ui/Toast';
import { getErrorMessage } from '@core/api/client';
import { useGeneratePdf } from '../hooks';

interface PdfActionsProps {
  inspectionId: string;
  existingPdfUrl: string | null;
}

export function PdfActions({ inspectionId, existingPdfUrl }: PdfActionsProps) {
  const [includePhotos, setIncludePhotos] = useState(true);
  const generatePdf = useGeneratePdf();

  const handleGenerate = async () => {
    try {
      await generatePdf.mutateAsync({
        inspectionId,
        options: { includePhotos },
      });
      toast({
        title: 'PDF genere avec succes',
        description: 'Le rapport est pret au telechargement.',
        variant: 'success',
      });
    } catch (error) {
      toast({
        title: 'Erreur de generation PDF',
        description: getErrorMessage(error),
        variant: 'destructive',
      });
    }
  };

  const handleDownload = () => {
    if (existingPdfUrl) {
      window.open(existingPdfUrl, '_blank');
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4 border rounded-lg bg-gray-50">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-gray-600" />
          <span className="font-medium">Rapport PDF</span>
        </div>
        {existingPdfUrl && (
          <span className="text-sm text-green-600 font-medium">
            PDF disponible
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="includePhotos"
          checked={includePhotos}
          onChange={(e) => setIncludePhotos(e.target.checked)}
          className="rounded border-gray-300"
        />
        <label htmlFor="includePhotos" className="text-sm text-gray-600">
          Inclure les photos 360
        </label>
      </div>

      <div className="flex gap-2">
        <Button
          onClick={handleGenerate}
          disabled={generatePdf.isPending}
          variant="outline"
          className="flex-1"
        >
          {generatePdf.isPending ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Generation...
            </>
          ) : (
            <>
              <FileText className="h-4 w-4 mr-2" />
              {existingPdfUrl ? 'Regenerer' : 'Generer'} PDF
            </>
          )}
        </Button>

        {existingPdfUrl && (
          <>
            <Button onClick={handleDownload} variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Telecharger
            </Button>
            <Button
              onClick={() => window.open(existingPdfUrl, '_blank')}
              variant="ghost"
              size="icon"
            >
              <ExternalLink className="h-4 w-4" />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
