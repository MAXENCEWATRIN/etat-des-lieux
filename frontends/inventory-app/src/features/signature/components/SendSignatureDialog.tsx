import { useState, useCallback } from 'react';
import { Plus, Trash2, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@shared/components/ui/Dialog';
import { Button } from '@shared/components/ui/Button';
import { Input } from '@shared/components/ui/Input';
import { Label } from '@shared/components/ui/Label';
import { toast } from '@shared/components/ui/Toast';
import { getErrorMessage } from '@core/api/client';
import { SignaturePad } from './SignaturePad';
import { useSendSignatureRequest } from '../hooks/useSignatureMutations';
import { SignatureMode } from '@shared/types/signature.types';

interface SignerField {
  id: string;
  email: string;
  name: string;
}

interface SendSignatureDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  inspectionId: string;
  prefillTenantName?: string;
  prefillTenantEmail?: string;
}

function generateId(): string {
  return Math.random().toString(36).slice(2, 9);
}

export function SendSignatureDialog({
  open,
  onOpenChange,
  inspectionId,
  prefillTenantName = '',
  prefillTenantEmail = '',
}: SendSignatureDialogProps) {
  const [mode, setMode] = useState<SignatureMode>(SignatureMode.REMOTE);
  const [signers, setSigners] = useState<SignerField[]>([
    {
      id: generateId(),
      email: prefillTenantEmail,
      name: prefillTenantName,
    },
  ]);
  const [agentName, setAgentName] = useState('');
  const [agentEmail, setAgentEmail] = useState('');
  const [agentSignatureDataUrl, setAgentSignatureDataUrl] = useState<
    string | null
  >(null);

  const sendMutation = useSendSignatureRequest(inspectionId);

  const handleAddSigner = () => {
    setSigners((prev) => [
      ...prev,
      { id: generateId(), email: '', name: '' },
    ]);
  };

  const handleRemoveSigner = (id: string) => {
    setSigners((prev) => prev.filter((s) => s.id !== id));
  };

  const handleSignerChange = (
    id: string,
    field: 'email' | 'name',
    value: string
  ) => {
    setSigners((prev) =>
      prev.map((s) => (s.id === id ? { ...s, [field]: value } : s))
    );
  };

  const handleAgentSignatureChange = useCallback(
    (dataUrl: string | null) => {
      setAgentSignatureDataUrl(dataUrl);
    },
    []
  );

  const isValid =
    agentName.trim().length > 0 &&
    agentEmail.trim().length > 0 &&
    agentSignatureDataUrl !== null &&
    signers.length > 0 &&
    signers.every((s) => s.email.trim().length > 0 && s.name.trim().length > 0);

  const handleSubmit = async () => {
    if (!isValid || !agentSignatureDataUrl) return;

    try {
      await sendMutation.mutateAsync({
        mode,
        signers: signers.map(({ email, name }) => ({ email, name })),
        agentSignature: {
          signatureImageData: agentSignatureDataUrl,
          agentName: agentName.trim(),
          agentEmail: agentEmail.trim(),
          userAgent: navigator.userAgent,
        },
      });
      toast({
        title: 'Demande de signature envoyée',
        description:
          mode === SignatureMode.REMOTE
            ? 'Un lien de signature a été envoyé aux signataires.'
            : 'La signature en présence a été initiée.',
        variant: 'success',
      });
      onOpenChange(false);
    } catch (error) {
      toast({
        title: "Erreur d'envoi",
        description: getErrorMessage(error),
        variant: 'destructive',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Envoyer pour signature</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-2">
          {/* Mode */}
          <div className="space-y-2">
            <Label>Mode de signature</Label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="mode"
                  value={SignatureMode.REMOTE}
                  checked={mode === SignatureMode.REMOTE}
                  onChange={() => setMode(SignatureMode.REMOTE)}
                  className="accent-primary"
                />
                <span className="text-sm">À distance</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="mode"
                  value={SignatureMode.IN_PRESENCE}
                  checked={mode === SignatureMode.IN_PRESENCE}
                  onChange={() => setMode(SignatureMode.IN_PRESENCE)}
                  className="accent-primary"
                />
                <span className="text-sm">En présence</span>
              </label>
            </div>
          </div>

          {/* Signataires */}
          <div className="space-y-3">
            <Label>Signataires</Label>
            {signers.map((signer, index) => (
              <div
                key={signer.id}
                className="flex gap-2 items-start border rounded-lg p-3 bg-gray-50"
              >
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">
                      Nom complet
                    </Label>
                    <Input
                      placeholder="Jean Dupont"
                      value={signer.name}
                      onChange={(e) =>
                        handleSignerChange(signer.id, 'name', e.target.value)
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">
                      Email
                    </Label>
                    <Input
                      type="email"
                      placeholder="jean.dupont@email.com"
                      value={signer.email}
                      onChange={(e) =>
                        handleSignerChange(signer.id, 'email', e.target.value)
                      }
                    />
                  </div>
                </div>
                {index > 0 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="mt-5 shrink-0 text-destructive hover:text-destructive"
                    onClick={() => handleRemoveSigner(signer.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddSigner}
            >
              <Plus className="h-4 w-4 mr-2" />
              Ajouter un signataire
            </Button>
          </div>

          {/* Signature agent */}
          <div className="space-y-3 border rounded-lg p-4 bg-blue-50">
            <Label className="text-blue-900 font-semibold">
              Signature de l&apos;agent (obligatoire)
            </Label>
            <p className="text-xs text-blue-700">
              En tant qu&apos;agent, vous devez signer en premier.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Nom de l&apos;agent</Label>
                <Input
                  placeholder="Marie Martin"
                  value={agentName}
                  onChange={(e) => setAgentName(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Email de l&apos;agent</Label>
                <Input
                  type="email"
                  placeholder="marie.martin@agence.fr"
                  value={agentEmail}
                  onChange={(e) => setAgentEmail(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Votre signature</Label>
              <SignaturePad
                onSignatureChange={handleAgentSignatureChange}
                height={160}
              />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={sendMutation.isPending}
          >
            Annuler
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={!isValid || sendMutation.isPending}
          >
            {sendMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Envoi en cours...
              </>
            ) : (
              'Envoyer pour signature'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
