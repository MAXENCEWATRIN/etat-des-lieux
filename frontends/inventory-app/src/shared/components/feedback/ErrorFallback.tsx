import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@shared/components/ui/Button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@shared/components/ui/Card';

interface ErrorFallbackProps {
  error?: Error | null;
  onReset?: () => void;
  title?: string;
  description?: string;
}

export function ErrorFallback({
  error,
  onReset,
  title = 'Une erreur est survenue',
  description = "Nous n'avons pas pu charger cette page. Veuillez réessayer.",
}: ErrorFallbackProps) {
  return (
    <div className="flex min-h-[400px] items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
            <AlertTriangle className="h-6 w-6 text-destructive" />
          </div>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent className="text-center">
          <p className="text-sm text-muted-foreground">{description}</p>
          {error && (
            <p className="mt-2 text-xs text-muted-foreground font-mono bg-muted p-2 rounded">
              {error.message}
            </p>
          )}
        </CardContent>
        {onReset && (
          <CardFooter className="justify-center">
            <Button onClick={onReset} variant="outline">
              <RefreshCw className="mr-2 h-4 w-4" />
              Réessayer
            </Button>
          </CardFooter>
        )}
      </Card>
    </div>
  );
}
