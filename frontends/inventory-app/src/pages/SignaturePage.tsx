import { useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import {
  CheckCircle2,
  AlertTriangle,
  FileText,
  Loader2,
  Clock,
} from 'lucide-react';
import { Button } from '@shared/components/ui/Button';
import { Input } from '@shared/components/ui/Input';
import { Label } from '@shared/components/ui/Label';
import { Card, CardContent } from '@shared/components/ui';
import { SignaturePad } from '@features/signature/components/SignaturePad';
import { useSignatureByToken } from '@features/signature/hooks/useSignatureByToken';
import { useSubmitSignature } from '@features/signature/hooks/useSignatureMutations';

type Step = 'loading' | 'error' | 'already-signed' | 'view' | 'sign' | 'confirmation';

export function SignaturePage() {
  const { token } = useParams<{ token: string }>();
  const [step, setStep] = useState<Step>('loading');
  const [signerName, setSignerName] = useState('');
  const [reservations, setReservations] = useState('');
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null);
  const [hasAccepted, setHasAccepted] = useState(false);
  const [signedPdfUrl, setSignedPdfUrl] = useState<string | null>(null);

  const {
    data: signatureData,
    isLoading,
    error,
  } = useSignatureByToken(token ?? '');

  const submitMutation = useSubmitSignature(token ?? '');

  // Determine step based on data
  const currentStep = (() => {
    if (isLoading) return 'loading';
    if (error) return 'error';
    if (signedPdfUrl) return 'confirmation';
    if (step === 'sign') return 'sign';
    if (step === 'confirmation') return 'confirmation';
    if (signatureData?.signerStatus === 'SIGNED') return 'already-signed';
    if (signatureData) return step === 'loading' ? 'view' : step;
    return 'error';
  })();

  // Init signer name from data
  if (signatureData && signerName === '' && signatureData.signerName) {
    setSignerName(signatureData.signerName);
  }

  const handleSignatureChange = useCallback((dataUrl: string | null) => {
    setSignatureDataUrl(dataUrl);
  }, []);

  const handleSubmit = async () => {
    if (!signatureDataUrl || !token) return;

    try {
      const result = await submitMutation.mutateAsync({
        signatureImageData: signatureDataUrl,
        signerName: signerName.trim(),
        reservations: reservations.trim() || undefined,
      });
      if (result.signedPdfUrl) {
        setSignedPdfUrl(result.signedPdfUrl);
      }
      setStep('confirmation');
    } catch {
      // Error handled by mutation
    }
  };

  const isSubmitValid = signatureDataUrl !== null && signerName.trim().length > 0 && hasAccepted;

  const errorStatus = (error as { statusCode?: number })?.statusCode;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold text-sm">
            U
          </div>
          <span className="font-semibold text-lg">UPlace</span>
          <span className="text-muted-foreground text-sm">
            Signature d'état des lieux
          </span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        {/* Loading */}
        {currentStep === 'loading' && (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
            <p className="text-muted-foreground">Chargement du document...</p>
          </div>
        )}

        {/* Error */}
        {currentStep === 'error' && (
          <Card className="max-w-md mx-auto">
            <CardContent className="flex flex-col items-center py-10 text-center">
              <AlertTriangle className="h-12 w-12 text-amber-500 mb-4" />
              {errorStatus === 410 ? (
                <>
                  <h2 className="text-xl font-semibold mb-2">Lien expiré</h2>
                  <p className="text-muted-foreground">
                    Ce lien de signature a expiré. Veuillez contacter votre agence
                    pour en obtenir un nouveau.
                  </p>
                </>
              ) : (
                <>
                  <h2 className="text-xl font-semibold mb-2">Lien invalide</h2>
                  <p className="text-muted-foreground">
                    Ce lien de signature n'est pas valide. Vérifiez que vous avez
                    bien copié l'adresse complète depuis votre email.
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        )}

        {/* Already signed */}
        {currentStep === 'already-signed' && signatureData && (
          <Card className="max-w-md mx-auto">
            <CardContent className="flex flex-col items-center py-10 text-center">
              <CheckCircle2 className="h-12 w-12 text-green-500 mb-4" />
              <h2 className="text-xl font-semibold mb-2">
                Déjà signé
              </h2>
              <p className="text-muted-foreground">
                Vous avez déjà signé ce document.
              </p>
            </CardContent>
          </Card>
        )}

        {/* View document */}
        {currentStep === 'view' && signatureData && (
          <div className="space-y-6">
            <Card>
              <CardContent className="py-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Adresse</span>
                    <p className="font-medium">{signatureData.propertyAddress}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Type</span>
                    <p className="font-medium">
                      {signatureData.inspectionType === 'ENTRY'
                        ? "État des lieux d'entrée"
                        : 'État des lieux de sortie'}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Date</span>
                    <p className="font-medium">
                      {signatureData.inspectionDate
                        ? new Date(signatureData.inspectionDate).toLocaleDateString('fr-FR')
                        : 'Non renseignée'}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Signataire</span>
                    <p className="font-medium">{signatureData.signerName}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Signers status */}
            <Card>
              <CardContent className="py-4">
                <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Statut des signatures
                </h3>
                <div className="space-y-2">
                  {signatureData.allSignersStatus.map((s) => (
                    <div key={s.email} className="flex items-center justify-between text-sm">
                      <div>
                        <span className="font-medium">{s.name}</span>
                        <span className="text-xs text-muted-foreground ml-2">
                          ({s.role === 'AGENT' ? 'Agent' : 'Locataire'})
                        </span>
                      </div>
                      {s.status === 'SIGNED' ? (
                        <span className="text-green-600 text-xs font-medium flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3" />
                          Signé
                        </span>
                      ) : (
                        <span className="text-amber-500 text-xs font-medium">En attente</span>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* PDF viewer */}
            <Card>
              <CardContent className="p-0">
                <div className="flex items-center gap-2 px-4 py-3 border-b">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Document à signer</span>
                </div>
                <iframe
                  src={signatureData.pdfViewUrl}
                  className="w-full border-0"
                  style={{ height: '70vh' }}
                  title="État des lieux PDF"
                />
              </CardContent>
            </Card>

            <div className="flex justify-center">
              <Button size="lg" onClick={() => setStep('sign')}>
                Passer à la signature
              </Button>
            </div>
          </div>
        )}

        {/* Sign */}
        {currentStep === 'sign' && signatureData && (
          <div className="space-y-6">
            <Card>
              <CardContent className="py-6 space-y-5">
                <h2 className="text-lg font-semibold">Signature électronique</h2>

                <div className="space-y-2">
                  <Label>Nom complet</Label>
                  <Input
                    value={signerName}
                    onChange={(e) => setSignerName(e.target.value)}
                    placeholder="Votre nom complet"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Votre signature</Label>
                  <SignaturePad
                    onSignatureChange={handleSignatureChange}
                    height={180}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Réserves éventuelles (optionnel)</Label>
                  <textarea
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    rows={3}
                    value={reservations}
                    onChange={(e) => setReservations(e.target.value)}
                    placeholder="Indiquez vos réserves si nécessaire..."
                  />
                </div>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-1 accent-primary"
                    checked={hasAccepted}
                    onChange={(e) => setHasAccepted(e.target.checked)}
                  />
                  <span className="text-sm text-muted-foreground">
                    Je reconnais avoir pris connaissance du document et j'accepte
                    de le signer électroniquement. Cette signature a la même valeur
                    qu'une signature manuscrite.
                  </span>
                </label>

                {submitMutation.isError && (
                  <p className="text-sm text-destructive">
                    Une erreur est survenue. Veuillez réessayer.
                  </p>
                )}
              </CardContent>
            </Card>

            <div className="flex gap-3 justify-between">
              <Button variant="outline" onClick={() => setStep('view')}>
                Retour au document
              </Button>
              <Button
                size="lg"
                onClick={handleSubmit}
                disabled={!isSubmitValid || submitMutation.isPending}
              >
                {submitMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Signature en cours...
                  </>
                ) : (
                  "Signer l'état des lieux"
                )}
              </Button>
            </div>
          </div>
        )}

        {/* Confirmation */}
        {currentStep === 'confirmation' && (
          <Card className="max-w-md mx-auto">
            <CardContent className="flex flex-col items-center py-10 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle2 className="h-8 w-8 text-green-600" />
              </div>
              <h2 className="text-xl font-semibold mb-2">
                Signature enregistrée
              </h2>
              {signedPdfUrl ? (
                <>
                  <p className="text-muted-foreground mb-4">
                    Toutes les signatures ont été recueillies. Le document final
                    vous sera envoyé par email.
                  </p>
                  <a
                    href={signedPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary underline hover:no-underline text-sm"
                  >
                    Télécharger le PDF signé
                  </a>
                </>
              ) : (
                <p className="text-muted-foreground">
                  Votre signature a été enregistrée. Le document sera finalisé
                  lorsque tous les signataires auront signé.
                </p>
              )}
            </CardContent>
          </Card>
        )}
      </main>

      <footer className="border-t py-4 mt-12">
        <div className="max-w-3xl mx-auto px-4 text-center text-xs text-muted-foreground">
          UPlace - Signature électronique sécurisée
        </div>
      </footer>
    </div>
  );
}
