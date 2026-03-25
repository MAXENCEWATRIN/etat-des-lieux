import { Building2, DoorOpen, MapPin, Ruler } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@shared/components/ui/Card';
import { Badge } from '@shared/components/ui/Badge';
import type { Property } from '@shared/types/property.types';

interface PropertyCardProps {
  property: Property;
  onClick?: () => void;
}

export function PropertyCard({ property, onClick }: PropertyCardProps) {
  const { address, propertyType, surfaceM2 } = property;

  return (
    <Card
      className={onClick ? 'cursor-pointer hover:shadow-md transition-shadow' : ''}
      onClick={onClick}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg font-medium line-clamp-1">
            {address.street}
          </CardTitle>
          <div className="flex items-center gap-2">
            {property.isFurnished && (
              <Badge variant="outline" className="border-blue-300 bg-blue-50 text-blue-700">
                Meublé
              </Badge>
            )}
            <Badge variant="secondary" className="capitalize">
              {propertyType}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4" />
          <span>
            {address.postalCode} {address.city}
          </span>
        </div>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Building2 className="h-4 w-4" />
            <span className="capitalize">{propertyType}</span>
          </div>
          {surfaceM2 && (
            <div className="flex items-center gap-1">
              <Ruler className="h-4 w-4" />
              <span>{surfaceM2} m²</span>
            </div>
          )}
          {property.roomConfigs && property.roomConfigs.length > 0 && (
            <div className="flex items-center gap-1">
              <DoorOpen className="h-4 w-4" />
              <span>{property.roomConfigs.reduce((sum, c) => sum + c.count, 0)} pièces</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
