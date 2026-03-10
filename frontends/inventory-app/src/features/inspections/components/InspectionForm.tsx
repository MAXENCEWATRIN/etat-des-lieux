import { useState } from 'react';
import { Calendar } from 'lucide-react';
import {
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@shared/components/ui';
import type { Property } from '@shared/types/property.types';
import type { CreateInspectionInput } from '@shared/types/inspection.types';
import { InspectionType } from '@shared/types/enums';

interface InspectionFormProps {
  properties: Property[];
  defaultPropertyId?: string;
  onSubmit: (data: CreateInspectionInput) => void;
  isLoading: boolean;
}

export function InspectionForm({
  properties,
  defaultPropertyId,
  onSubmit,
  isLoading,
}: InspectionFormProps) {
  const [propertyId, setPropertyId] = useState(defaultPropertyId ?? '');
  const [type, setType] = useState<InspectionType>(InspectionType.ENTRY);
  const [scheduledDate, setScheduledDate] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!propertyId) return;

    onSubmit({
      propertyId,
      type,
      scheduledDate: scheduledDate || undefined,
    });
  };

  return (
    <Card>
      <form onSubmit={handleSubmit}>
        <CardHeader>
          <CardTitle>Informations de l'inspection</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="property">Bien immobilier</Label>
            <Select value={propertyId} onValueChange={setPropertyId}>
              <SelectTrigger id="property">
                <SelectValue placeholder="Sélectionnez un bien" />
              </SelectTrigger>
              <SelectContent>
                {properties.map((property) => (
                  <SelectItem key={property.id} value={property.id}>
                    {property.address.street}, {property.address.city}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Type d'état des lieux</Label>
            <Select
              value={type}
              onValueChange={(value) => setType(value as InspectionType)}
            >
              <SelectTrigger id="type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={InspectionType.ENTRY}>
                  État des lieux d'entrée
                </SelectItem>
                <SelectItem value={InspectionType.EXIT}>
                  État des lieux de sortie
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Date prévue (optionnel)</Label>
            <div className="relative">
              <Input
                id="date"
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="pl-10"
              />
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" disabled={!propertyId || isLoading} className="w-full">
            {isLoading ? 'Création...' : "Créer l'état des lieux"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
