import { toast } from '@shared/components/ui/Toast';

export function useToast() {
  const showSuccess = (message: string, title?: string) => {
    toast({
      variant: 'success',
      title: title || 'Succès',
      description: message,
    });
  };

  const showError = (message: string, title?: string) => {
    toast({
      variant: 'destructive',
      title: title || 'Erreur',
      description: message,
    });
  };

  const showInfo = (message: string, title?: string) => {
    toast({
      title: title || 'Information',
      description: message,
    });
  };

  return {
    toast,
    showSuccess,
    showError,
    showInfo,
  };
}
