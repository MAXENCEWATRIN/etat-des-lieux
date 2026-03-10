import { useState } from 'react';
import {
  FileSignature,
  Send,
  XCircle,
  RefreshCw,
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { Button } from '@shared/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@shared/components/ui';
import { toast } from '@shared/components/ui/Toast';
import { getErrorMessage } from '@core/api/client';
import { useSignatureStatus } from '../hooks/useSignatureStatus';
import {
  useCancelSignature,
  useResendSignatureLink,
} from '../hooks/useSignatureMutations';
import { SendSignatureDialog } from './SendSignatureDialog';
import { SignatureRequestStatus } from '@shared/types/signature.types';

interface SignatureStatusPanelProps {
  inspectionId: string;
  inspectionStatus: string;
  hasPdf: boolean;
  tenantName?: string;
  tenantEmail?: string;
  signedPdfUrl?: string | null;
}

export function SignatureStatusPanel({
  inspectionId,
  inspectionStatus,
  hasPdf,
  tenantName,
  tenantEmail,
  signedPdfUrl,
}: SignatureStatusPanelProps) {
  const [isSendDialogOpen, setIsSendDialogOpen] = useState(false);

  const { data: signatureStatus, isLoading } = useSignatureStatus(inspectionId);
  const cancelMutation = useCancelSignature(inspectionId);
  const resendMutation = useResendSignatureLink(inspectionId);

  const activeRequest = signatureStatus?.activeRequest;

  const handleCancel = async () => {
    try {
      await cancelMutation.mutateAsync({});
      toast({
        title: 'Demande annulee',
        description: 'La demande de signature a été annulée.',
        variant: 'success',
      });
    } catch (error) {
      toast({
        title: 'Erreur',
        description: getErrorMessage(error),
        variant: 'destructive',
      });
    }
  };

  const handleResend = async (email: string) => {
    try {
      await resendMutation.mutateAsync({ signerEmail: email });
      toast({
        title: 'Lien renvoye',
        description: `Un nouveau lien a ete envoye a ${email}.`,
        variant: 'success',
      });
    } catch (error) {
      toast({
        title: 'Erreur',
        description: getErrorMessage(error),
        variant: 'destructive',
      });
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-6">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  // Inspection is SIGNED - show completed state
  if (inspectionStatus === 'SIGNED') {
    return (
      <Card className="border-green-200 bg-green-50">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2 text-green-800">
            <CheckCircle2 className="h-4 w-4" />
            Document signé
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-green-700 mb-3">
            L'état des lieux a été signé par toutes les parties.
          </p>
          {signedPdfUrl && (
            <a
              href={signedPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-green-800 underline hover:no-underline"
            >
              Télécharger le PDF signé
            </a>
          )}
        </CardContent>
      </Card>
    );
  }

  // Active signature request exists
  if (activeRequest) {
    const ACTIVE_STATUSES: SignatureRequestStatus[] = [
      SignatureRequestStatus.PENDING_AGENT,
      SignatureRequestStatus.AGENT_SIGNED,
      SignatureRequestStatus.PENDING_TENANTS,
      SignatureRequestStatus.PARTIALLY_SIGNED,
    ];
    const isPending = ACTIVE_STATUSES.includes(activeRequest.status);

    return (
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2 text-blue-800">
            <Clock className="h-4 w-4" />
            Signature en cours
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            {activeRequest.signers.map((signer) => (
              <div
                key={signer.email}
                className="flex items-center justify-between text-sm"
              >
                <div>
                  <span className="font-medium">{signer.name}</span>
                  <span className="text-muted-foreground ml-2">
                    ({signer.email})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {signer.status === 'SIGNED' ? (
                    <span className="flex items-center gap-1 text-green-700 text-xs font-medium">
                      <CheckCircle2 className="h-3 w-3" />
                      Signe
                    </span>
                  ) : (
                    <>
                      <span className="flex items-center gap-1 text-amber-600 text-xs font-medium">
                        <AlertCircle className="h-3 w-3" />
                        En attente
                      </span>
                      {isPending && activeRequest.mode === 'REMOTE' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 px-2 text-xs"
                          onClick={() => handleResend(signer.email)}
                          disabled={resendMutation.isPending}
                        >
                          <RefreshCw className="h-3 w-3 mr-1" />
                          Relancer
                        </Button>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="text-xs text-muted-foreground">
            Expire le{' '}
            {new Date(activeRequest.expiresAt).toLocaleDateString('fr-FR', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </div>

          {isPending && (
            <div className="flex justify-end pt-1">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCancel}
                disabled={cancelMutation.isPending}
                className="text-destructive hover:text-destructive"
              >
                <XCircle className="h-3 w-3 mr-1" />
                Annuler la demande
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  // No active request, inspection is COMPLETED - show send button
  if (inspectionStatus === 'COMPLETED' && hasPdf) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <FileSignature className="h-4 w-4" />
            Signature electronique
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-3">
            Envoyez le document pour signature electronique aux locataires.
          </p>
          <Button size="sm" onClick={() => setIsSendDialogOpen(true)}>
            <Send className="h-4 w-4 mr-2" />
            Envoyer pour signature
          </Button>

          <SendSignatureDialog
            open={isSendDialogOpen}
            onOpenChange={setIsSendDialogOpen}
            inspectionId={inspectionId}
            prefillTenantName={tenantName}
            prefillTenantEmail={tenantEmail}
          />
        </CardContent>
      </Card>
    );
  }

  return null;
}
