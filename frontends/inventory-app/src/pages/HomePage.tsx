import { Building2, ClipboardList, AlertTriangle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@shared/components/ui/Card';
import { Button } from '@shared/components/ui/Button';
import { useConfig } from '@shared/hooks/useConfig';
import { Badge } from '@shared/components/ui/Badge';

export function HomePage() {
  const { speechToTextMode, llmEnabled, isLoading: configLoading } = useConfig();

  const features = [
    {
      title: 'Biens immobiliers',
      description: 'Gérez vos propriétés et leurs informations.',
      icon: Building2,
      href: '/properties',
      color: 'text-blue-500',
    },
    {
      title: 'États des lieux',
      description: "Créez et consultez les états des lieux d'entrée et de sortie.",
      icon: ClipboardList,
      href: '/inspections',
      color: 'text-green-500',
    },
    {
      title: "Points d'attention",
      description: "Suivez l'évolution des problèmes signalés.",
      icon: AlertTriangle,
      href: '/attention-points',
      color: 'text-orange-500',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Bienvenue</h1>
        <p className="text-muted-foreground mt-2">
          Application de gestion des états des lieux
        </p>
      </div>

      {/* Config status */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Configuration système</CardTitle>
          <CardDescription>
            Paramètres actuels de l'application
          </CardDescription>
        </CardHeader>
        <CardContent>
          {configLoading ? (
            <p className="text-sm text-muted-foreground">Chargement...</p>
          ) : (
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Speech-to-Text:</span>
                <Badge variant={speechToTextMode === 'whisper' ? 'default' : 'secondary'}>
                  {speechToTextMode === 'whisper' ? 'Whisper' : 'Mock'}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">LLM:</span>
                <Badge variant={llmEnabled ? 'success' : 'secondary'}>
                  {llmEnabled ? 'Activé' : 'Désactivé'}
                </Badge>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Feature cards */}
      <div className="grid gap-4 md:grid-cols-3">
        {features.map((feature) => (
          <Card key={feature.href} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className={`w-10 h-10 rounded-lg bg-muted flex items-center justify-center ${feature.color}`}>
                <feature.icon className="h-5 w-5" />
              </div>
              <CardTitle className="text-lg mt-4">{feature.title}</CardTitle>
              <CardDescription>{feature.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="ghost" className="p-0 h-auto">
                <Link to={feature.href} className="flex items-center gap-1 text-sm">
                  Accéder
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick stats placeholder */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Aperçu rapide</CardTitle>
          <CardDescription>
            Statistiques de vos biens et états des lieux
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Sélectionnez un bien pour voir ses états des lieux et points d'attention.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
