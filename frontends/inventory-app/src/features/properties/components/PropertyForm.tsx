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
  { value: 'Appartement', label: 'Appartement' },
  { value: 'Maison', label: 'Maison' },
  { value: 'Studio', label: 'Studio' },
  { value: 'Loft', label: 'Loft' },
  { value: 'Local commercial', label: 'Local commercial' },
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
    propertyType: property?.propertyType || 'Appartement',
    surfaceM2: property?.surfaceM2 || undefined,
    roomConfigs: property?.roomConfigs || [],
    floor: property?.floor || '',
    apartmentNumber: property?.apartmentNumber || '',
    digicode: property?.digicode || '',
    buildingNumber: property?.buildingNumber || '',
    ownerName: property?.ownerName || '',
    isFurnished: property?.isFurnished ?? false,
  });

  const handleChange = (field: keyof CreatePropertyInput, value: string | number | boolean) => {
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

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="floor">Étage</Label>
              <Input
                id="floor"
                value={formData.floor || ''}
                onChange={(e) => handleChange('floor', e.target.value)}
                placeholder="ex: 3"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="apartmentNumber">N° d'appartement</Label>
              <Input
                id="apartmentNumber"
                value={formData.apartmentNumber || ''}
                onChange={(e) => handleChange('apartmentNumber', e.target.value)}
                placeholder="ex: 12B"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="digicode">Digicode</Label>
              <Input
                id="digicode"
                value={formData.digicode || ''}
                onChange={(e) => handleChange('digicode', e.target.value)}
                placeholder="ex: 1234A"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="buildingNumber">N° de bâtiment</Label>
              <Input
                id="buildingNumber"
                value={formData.buildingNumber || ''}
                onChange={(e) => handleChange('buildingNumber', e.target.value)}
                placeholder="ex: Bat. C"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ownerName">Propriétaire</Label>
            <Input
              id="ownerName"
              value={formData.ownerName || ''}
              onChange={(e) => handleChange('ownerName', e.target.value)}
              placeholder="Nom du propriétaire"
            />
          </div>

          <Accordion type="single" collapsible>
            <AccordionItem value="rooms">
              <AccordionTrigger>
                <div className="flex items-center gap-2">
                  Pièces du bien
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

          <div className="flex items-center gap-3 pt-1">
            <input
              type="checkbox"
              id="isFurnished"
              checked={formData.isFurnished ?? false}
              onChange={(e) => handleChange('isFurnished', e.target.checked)}
              className="h-4 w-4 rounded border-border cursor-pointer"
            />
            <Label htmlFor="isFurnished" className="cursor-pointer font-normal">
              Bien meublé
            </Label>
            {formData.isFurnished && (
              <Badge variant="secondary" className="text-xs">Meublé</Badge>
            )}
          </div>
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
