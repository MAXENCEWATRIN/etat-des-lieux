import { useState } from 'react';
import { Button } from '@shared/components/ui/Button';
import { Input } from '@shared/components/ui/Input';
import { Label } from '@shared/components/ui/Label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@shared/components/ui/Select';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@shared/components/ui/Card';
import { Badge } from '@shared/components/ui/Badge';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '@shared/components/ui/Accordion';
import { LoadingSpinner } from '@shared/components/feedback/LoadingSpinner';
import type { CreatePropertyInput, Property, RoomConfig } from '@shared/types/property.types';
import { RoomPicker } from './RoomPicker';

interface PropertyFormProps {
  property?: Property;
  onSubmit: (data: CreatePropertyInput) => void;
  onCancel?: () => void;
  isLoading?: boolean;
}

const propertyTypes = [
  { value: 'apartment', label: 'Appartement' },
  { value: 'house', label: 'Maison' },
  { value: 'studio', label: 'Studio' },
  { value: 'loft', label: 'Loft' },
  { value: 'commercial', label: 'Local commercial' },
];

export function PropertyForm({
  property,
  onSubmit,
  onCancel,
  isLoading,
}: PropertyFormProps) {
  const [formData, setFormData] = useState<CreatePropertyInput>({
    street: property?.address.street || '',
    city: property?.address.city || '',
    postalCode: property?.address.postalCode || '',
    country: property?.address.country || 'France',
    propertyType: property?.propertyType || 'apartment',
    surfaceM2: property?.surfaceM2 || undefined,
    roomConfigs: property?.roomConfigs || [],
  });

  const handleChange = (field: keyof CreatePropertyInput, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleRoomConfigsChange = (configs: RoomConfig[]) => {
    setFormData((prev) => ({ ...prev, roomConfigs: configs }));
  };

  const totalRooms = (formData.roomConfigs ?? []).reduce((sum, c) => sum + c.count, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <Card>
      <form onSubmit={handleSubmit}>
        <CardHeader>
          <CardTitle>{property ? 'Modifier le bien' : 'Nouveau bien'}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="street">Adresse</Label>
            <Input
              id="street"
              value={formData.street}
              onChange={(e) => handleChange('street', e.target.value)}
              placeholder="123 rue de la Paix"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="postalCode">Code postal</Label>
              <Input
                id="postalCode"
                value={formData.postalCode}
                onChange={(e) => handleChange('postalCode', e.target.value)}
                placeholder="75001"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="city">Ville</Label>
              <Input
                id="city"
                value={formData.city}
                onChange={(e) => handleChange('city', e.target.value)}
                placeholder="Paris"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="country">Pays</Label>
            <Input
              id="country"
              value={formData.country}
              onChange={(e) => handleChange('country', e.target.value)}
              placeholder="France"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="propertyType">Type de bien</Label>
              <Select
                value={formData.propertyType}
                onValueChange={(value) => handleChange('propertyType', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner..." />
                </SelectTrigger>
                <SelectContent>
                  {propertyTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="surfaceM2">Surface (m²)</Label>
              <Input
                id="surfaceM2"
                type="number"
                min="0"
                value={formData.surfaceM2 || ''}
                onChange={(e) =>
                  handleChange('surfaceM2', e.target.value ? Number(e.target.value) : 0)
                }
                placeholder="50"
              />
            </div>
          </div>

          <Accordion type="single" collapsible>
            <AccordionItem value="rooms">
              <AccordionTrigger>
                <div className="flex items-center gap-2">
                  Pieces du bien
                  {totalRooms > 0 && (
                    <Badge variant="secondary">{totalRooms}</Badge>
                  )}
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <RoomPicker
                  value={formData.roomConfigs ?? []}
                  onChange={handleRoomConfigsChange}
                />
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </CardContent>
        <CardFooter className="flex justify-end gap-2">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Annuler
            </Button>
          )}
          <Button type="submit" disabled={isLoading}>
            {isLoading && <LoadingSpinner size="sm" className="mr-2" />}
            {property ? 'Enregistrer' : 'Créer'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
