import { useState } from 'react';
import { Building2, Zap, Key, Pencil, Save, X } from 'lucide-react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@shared/components/ui/Card';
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
import { toast } from '@shared/components/ui/Toast';
import { getErrorMessage } from '@core/api/client';
import type { Property, UpdatePropertyInput, EnergyInfo, KeySet } from '@shared/types/property.types';

// ─── Types internes ────────────────────────────────────────────────────────────

interface PropertyInfoSectionsProps {
  property: Property;
  editable?: boolean;
  onUpdate?: (data: UpdatePropertyInput) => Promise<void>;
  isUpdating?: boolean;
}

// Sous-état pour la section "Bien"
interface PropertySectionState {
  floor: string;
  apartmentNumber: string;
  digicode: string;
  buildingNumber: string;
  ownerName: string;
}

// Sous-état pour la section "Energie"
interface EnergySectionState {
  heatingType: string;
  heatingEnergy: string;
  distributionType: string;
  lastMaintenanceDate: string;
  hotWaterType: string;
  waterMeterLocation: string;
  waterMeterValue: string;
  electricMeterLocation: string;
  electricMeterValue: string;
  gasMeterLocation: string;
  gasMeterValue: string;
}

// Sous-état pour la section "Cles"
interface KeysSectionState {
  doorKeyQty: number;
  mailboxKeyQty: number;
  badgeQty: number;
  badgeDescription: string;
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

const EMPTY_LABEL = 'Non renseigne';

const NONE_VALUE = '_none';

const DISTRIBUTION_OPTIONS = [
  { value: NONE_VALUE, label: 'Non renseigne' },
  { value: 'city', label: 'Ville' },
  { value: 'individual', label: 'Individuel' },
  { value: 'collective', label: 'Collectif' },
];

const HOT_WATER_OPTIONS = [
  { value: NONE_VALUE, label: 'Non renseigne' },
  { value: 'city', label: 'Ville' },
  { value: 'individual', label: 'Individuel' },
  { value: 'collective', label: 'Collectif' },
];

function nullToEmpty(value: string | null | undefined): string {
  return value ?? '';
}

function emptyToNull(value: string): string | null {
  return value.trim() === '' ? null : value.trim();
}

function displayValue(value: string | null | undefined): React.ReactNode {
  if (!value || value.trim() === '') {
    return <span className="text-muted-foreground italic">{EMPTY_LABEL}</span>;
  }
  return <span>{value}</span>;
}

function getKeySetByType(keySets: KeySet[], type: string): KeySet | undefined {
  return keySets.find((k) => k.type === type);
}

const DISTRIBUTION_LABELS: Record<string, string> = {
  city: 'Ville',
  individual: 'Individuel',
  collective: 'Collectif',
};

function displayDistribution(value: string | null | undefined): React.ReactNode {
  if (!value) return <span className="text-muted-foreground italic">{EMPTY_LABEL}</span>;
  return <span>{DISTRIBUTION_LABELS[value] ?? value}</span>;
}

// ─── Sous-composants ──────────────────────────────────────────────────────────

interface FieldRowProps {
  label: string;
  value: React.ReactNode;
}

function FieldRow({ label, value }: FieldRowProps) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</p>
      <div className="text-sm">{value}</div>
    </div>
  );
}

// ─── Section "Bien" ────────────────────────────────────────────────────────────

interface PropertySectionProps {
  property: Property;
  editable: boolean;
  onUpdate: (data: UpdatePropertyInput) => Promise<void>;
  isUpdating: boolean;
}

function PropertySection({ property, editable, onUpdate, isUpdating }: PropertySectionProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<PropertySectionState>({
    floor: nullToEmpty(property.floor),
    apartmentNumber: nullToEmpty(property.apartmentNumber),
    digicode: nullToEmpty(property.digicode),
    buildingNumber: nullToEmpty(property.buildingNumber),
    ownerName: nullToEmpty(property.ownerName),
  });

  const handleEdit = () => {
    setDraft({
      floor: nullToEmpty(property.floor),
      apartmentNumber: nullToEmpty(property.apartmentNumber),
      digicode: nullToEmpty(property.digicode),
      buildingNumber: nullToEmpty(property.buildingNumber),
      ownerName: nullToEmpty(property.ownerName),
    });
    setIsEditing(true);
  };

  const handleCancel = () => setIsEditing(false);

  const handleSave = async () => {
    try {
      await onUpdate({
        floor: emptyToNull(draft.floor),
        apartmentNumber: emptyToNull(draft.apartmentNumber),
        digicode: emptyToNull(draft.digicode),
        buildingNumber: emptyToNull(draft.buildingNumber),
        ownerName: emptyToNull(draft.ownerName),
      });
      setIsEditing(false);
      toast({ title: 'Informations enregistrées', variant: 'success' });
    } catch (error) {
      toast({
        title: 'Erreur lors de la sauvegarde',
        description: getErrorMessage(error),
        variant: 'destructive',
      });
    }
  };

  const handleChange = (field: keyof PropertySectionState, value: string) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-primary" />
            <CardTitle className="text-base font-semibold">Bien</CardTitle>
          </div>
          {editable && !isEditing && (
            <Button variant="ghost" size="sm" onClick={handleEdit}>
              <Pencil className="h-3.5 w-3.5 mr-1.5" />
              Modifier
            </Button>
          )}
          {isEditing && (
            <div className="flex gap-2">
              <Button size="sm" onClick={handleSave} disabled={isUpdating}>
                <Save className="h-3.5 w-3.5 mr-1.5" />
                Enregistrer
              </Button>
              <Button variant="outline" size="sm" onClick={handleCancel} disabled={isUpdating}>
                <X className="h-3.5 w-3.5 mr-1.5" />
                Annuler
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {isEditing ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="prop-floor">Etage</Label>
              <Input
                id="prop-floor"
                value={draft.floor}
                onChange={(e) => handleChange('floor', e.target.value)}
                placeholder="ex: 3"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prop-apt-number">N° d'appartement</Label>
              <Input
                id="prop-apt-number"
                value={draft.apartmentNumber}
                onChange={(e) => handleChange('apartmentNumber', e.target.value)}
                placeholder="ex: 12B"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prop-digicode">Digicode</Label>
              <Input
                id="prop-digicode"
                value={draft.digicode}
                onChange={(e) => handleChange('digicode', e.target.value)}
                placeholder="ex: 1234A"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prop-building">N° de batiment</Label>
              <Input
                id="prop-building"
                value={draft.buildingNumber}
                onChange={(e) => handleChange('buildingNumber', e.target.value)}
                placeholder="ex: Bat. C"
              />
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="prop-owner">Proprietaire</Label>
              <Input
                id="prop-owner"
                value={draft.ownerName}
                onChange={(e) => handleChange('ownerName', e.target.value)}
                placeholder="Nom du proprietaire"
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FieldRow label="Etage" value={displayValue(property.floor)} />
            <FieldRow label="N° d'appartement" value={displayValue(property.apartmentNumber)} />
            <FieldRow label="Digicode" value={displayValue(property.digicode)} />
            <FieldRow label="N° de batiment" value={displayValue(property.buildingNumber)} />
            <FieldRow
              label="Adresse"
              value={
                <span>
                  {property.address.street}, {property.address.postalCode} {property.address.city}
                </span>
              }
            />
            <FieldRow label="Proprietaire" value={displayValue(property.ownerName)} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ─── Section "Informations energetiques" ──────────────────────────────────────

interface EnergySectionProps {
  property: Property;
  editable: boolean;
  onUpdate: (data: UpdatePropertyInput) => Promise<void>;
  isUpdating: boolean;
}

function EnergySection({ property, editable, onUpdate, isUpdating }: EnergySectionProps) {
  const [isEditing, setIsEditing] = useState(false);

  const buildDraftFromProperty = (): EnergySectionState => ({
    heatingType: nullToEmpty(property.energyInfo?.heatingType),
    heatingEnergy: nullToEmpty(property.energyInfo?.heatingEnergy),
    distributionType: nullToEmpty(property.energyInfo?.distributionType),
    lastMaintenanceDate: nullToEmpty(property.energyInfo?.lastMaintenanceDate),
    hotWaterType: nullToEmpty(property.energyInfo?.hotWaterType),
    waterMeterLocation: nullToEmpty(property.energyInfo?.waterMeterLocation),
    waterMeterValue: nullToEmpty(property.energyInfo?.waterMeterValue),
    electricMeterLocation: nullToEmpty(property.energyInfo?.electricMeterLocation),
    electricMeterValue: nullToEmpty(property.energyInfo?.electricMeterValue),
    gasMeterLocation: nullToEmpty(property.energyInfo?.gasMeterLocation),
    gasMeterValue: nullToEmpty(property.energyInfo?.gasMeterValue),
  });

  const [draft, setDraft] = useState<EnergySectionState>(buildDraftFromProperty);

  const handleEdit = () => {
    setDraft(buildDraftFromProperty());
    setIsEditing(true);
  };

  const handleCancel = () => setIsEditing(false);

  const handleSave = async () => {
    const energyInfo: EnergyInfo = {
      heatingType: emptyToNull(draft.heatingType),
      heatingEnergy: emptyToNull(draft.heatingEnergy),
      distributionType: emptyToNull(draft.distributionType),
      lastMaintenanceDate: emptyToNull(draft.lastMaintenanceDate),
      hotWaterType: emptyToNull(draft.hotWaterType),
      waterMeterLocation: emptyToNull(draft.waterMeterLocation),
      waterMeterValue: emptyToNull(draft.waterMeterValue),
      electricMeterLocation: emptyToNull(draft.electricMeterLocation),
      electricMeterValue: emptyToNull(draft.electricMeterValue),
      gasMeterLocation: emptyToNull(draft.gasMeterLocation),
      gasMeterValue: emptyToNull(draft.gasMeterValue),
    };

    try {
      await onUpdate({ energyInfo });
      setIsEditing(false);
      toast({ title: 'Informations énergétiques enregistrées', variant: 'success' });
    } catch (error) {
      toast({
        title: 'Erreur lors de la sauvegarde',
        description: getErrorMessage(error),
        variant: 'destructive',
      });
    }
  };

  const handleChange = (field: keyof EnergySectionState, value: string) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const energy = property.energyInfo;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-primary" />
            <CardTitle className="text-base font-semibold">Informations énergétiques</CardTitle>
          </div>
          {editable && !isEditing && (
            <Button variant="ghost" size="sm" onClick={handleEdit}>
              <Pencil className="h-3.5 w-3.5 mr-1.5" />
              Modifier
            </Button>
          )}
          {isEditing && (
            <div className="flex gap-2">
              <Button size="sm" onClick={handleSave} disabled={isUpdating}>
                <Save className="h-3.5 w-3.5 mr-1.5" />
                Enregistrer
              </Button>
              <Button variant="outline" size="sm" onClick={handleCancel} disabled={isUpdating}>
                <X className="h-3.5 w-3.5 mr-1.5" />
                Annuler
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {isEditing ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="energy-heating-type">Type de chauffage</Label>
                <Input
                  id="energy-heating-type"
                  value={draft.heatingType}
                  onChange={(e) => handleChange('heatingType', e.target.value)}
                  placeholder="ex: Radiateurs"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="energy-heating-energy">Energie de chauffe</Label>
                <Input
                  id="energy-heating-energy"
                  value={draft.heatingEnergy}
                  onChange={(e) => handleChange('heatingEnergy', e.target.value)}
                  placeholder="ex: Gaz, Electrique"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="energy-distribution">Distribution</Label>
                <Select
                  value={draft.distributionType || NONE_VALUE}
                  onValueChange={(value) => handleChange('distributionType', value === NONE_VALUE ? '' : value)}
                >
                  <SelectTrigger id="energy-distribution">
                    <SelectValue placeholder="Selectionner..." />
                  </SelectTrigger>
                  <SelectContent>
                    {DISTRIBUTION_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="energy-maintenance-date">Date dernier entretien</Label>
                <Input
                  id="energy-maintenance-date"
                  type="date"
                  value={draft.lastMaintenanceDate}
                  onChange={(e) => handleChange('lastMaintenanceDate', e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="energy-hot-water">Type eau chaude</Label>
                <Select
                  value={draft.hotWaterType || NONE_VALUE}
                  onValueChange={(value) => handleChange('hotWaterType', value === NONE_VALUE ? '' : value)}
                >
                  <SelectTrigger id="energy-hot-water">
                    <SelectValue placeholder="Selectionner..." />
                  </SelectTrigger>
                  <SelectContent>
                    {HOT_WATER_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-sm font-medium text-muted-foreground">Compteurs</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Compteur eau</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      value={draft.waterMeterLocation}
                      onChange={(e) => handleChange('waterMeterLocation', e.target.value)}
                      placeholder="Localisation"
                    />
                    <Input
                      value={draft.waterMeterValue}
                      onChange={(e) => handleChange('waterMeterValue', e.target.value)}
                      placeholder="Valeur"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Compteur electricite</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      value={draft.electricMeterLocation}
                      onChange={(e) => handleChange('electricMeterLocation', e.target.value)}
                      placeholder="Localisation"
                    />
                    <Input
                      value={draft.electricMeterValue}
                      onChange={(e) => handleChange('electricMeterValue', e.target.value)}
                      placeholder="Valeur"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Compteur gaz</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      value={draft.gasMeterLocation}
                      onChange={(e) => handleChange('gasMeterLocation', e.target.value)}
                      placeholder="Localisation"
                    />
                    <Input
                      value={draft.gasMeterValue}
                      onChange={(e) => handleChange('gasMeterValue', e.target.value)}
                      placeholder="Valeur"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <FieldRow label="Type de chauffage" value={displayValue(energy?.heatingType)} />
              <FieldRow label="Energie de chauffe" value={displayValue(energy?.heatingEnergy)} />
              <FieldRow label="Distribution" value={displayDistribution(energy?.distributionType)} />
              <FieldRow
                label="Dernier entretien"
                value={displayValue(
                  energy?.lastMaintenanceDate
                    ? new Date(energy.lastMaintenanceDate).toLocaleDateString('fr-FR')
                    : null
                )}
              />
              <FieldRow label="Type eau chaude" value={displayDistribution(energy?.hotWaterType)} />
            </div>
            <div className="space-y-3">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Compteurs</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Eau</p>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <FieldRow label="Localisation" value={displayValue(energy?.waterMeterLocation)} />
                    <FieldRow label="Valeur" value={displayValue(energy?.waterMeterValue)} />
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Electricite</p>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <FieldRow label="Localisation" value={displayValue(energy?.electricMeterLocation)} />
                    <FieldRow label="Valeur" value={displayValue(energy?.electricMeterValue)} />
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Gaz</p>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <FieldRow label="Localisation" value={displayValue(energy?.gasMeterLocation)} />
                    <FieldRow label="Valeur" value={displayValue(energy?.gasMeterValue)} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ─── Section "Cles / Commandes" ───────────────────────────────────────────────

interface KeysSectionProps {
  property: Property;
  editable: boolean;
  onUpdate: (data: UpdatePropertyInput) => Promise<void>;
  isUpdating: boolean;
}

function KeysSection({ property, editable, onUpdate, isUpdating }: KeysSectionProps) {
  const [isEditing, setIsEditing] = useState(false);

  const buildDraftFromProperty = (): KeysSectionState => ({
    doorKeyQty: getKeySetByType(property.keySets, 'door')?.quantity ?? 0,
    mailboxKeyQty: getKeySetByType(property.keySets, 'mailbox')?.quantity ?? 0,
    badgeQty: getKeySetByType(property.keySets, 'badge')?.quantity ?? 0,
    badgeDescription: nullToEmpty(getKeySetByType(property.keySets, 'badge')?.description),
  });

  const [draft, setDraft] = useState<KeysSectionState>(buildDraftFromProperty);

  const handleEdit = () => {
    setDraft(buildDraftFromProperty());
    setIsEditing(true);
  };

  const handleCancel = () => setIsEditing(false);

  const handleSave = async () => {
    const keySets: KeySet[] = [];

    if (draft.doorKeyQty > 0) {
      keySets.push({ type: 'door', quantity: draft.doorKeyQty });
    }
    if (draft.mailboxKeyQty > 0) {
      keySets.push({ type: 'mailbox', quantity: draft.mailboxKeyQty });
    }
    if (draft.badgeQty > 0) {
      keySets.push({
        type: 'badge',
        quantity: draft.badgeQty,
        description: emptyToNull(draft.badgeDescription),
      });
    }

    try {
      await onUpdate({ keySets });
      setIsEditing(false);
      toast({ title: 'Clés / commandes enregistrées', variant: 'success' });
    } catch (error) {
      toast({
        title: 'Erreur lors de la sauvegarde',
        description: getErrorMessage(error),
        variant: 'destructive',
      });
    }
  };

  const handleChange = (field: keyof KeysSectionState, value: string | number) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const doorKey = getKeySetByType(property.keySets, 'door');
  const mailboxKey = getKeySetByType(property.keySets, 'mailbox');
  const badge = getKeySetByType(property.keySets, 'badge');

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Key className="h-4 w-4 text-primary" />
            <CardTitle className="text-base font-semibold">Cles / Commandes</CardTitle>
          </div>
          {editable && !isEditing && (
            <Button variant="ghost" size="sm" onClick={handleEdit}>
              <Pencil className="h-3.5 w-3.5 mr-1.5" />
              Modifier
            </Button>
          )}
          {isEditing && (
            <div className="flex gap-2">
              <Button size="sm" onClick={handleSave} disabled={isUpdating}>
                <Save className="h-3.5 w-3.5 mr-1.5" />
                Enregistrer
              </Button>
              <Button variant="outline" size="sm" onClick={handleCancel} disabled={isUpdating}>
                <X className="h-3.5 w-3.5 mr-1.5" />
                Annuler
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {isEditing ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="keys-door">Cles de porte</Label>
              <Input
                id="keys-door"
                type="number"
                min="0"
                value={draft.doorKeyQty}
                onChange={(e) => handleChange('doorKeyQty', Number(e.target.value))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="keys-mailbox">Cles boite aux lettres</Label>
              <Input
                id="keys-mailbox"
                type="number"
                min="0"
                value={draft.mailboxKeyQty}
                onChange={(e) => handleChange('mailboxKeyQty', Number(e.target.value))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="keys-badge-qty">Badge (quantite)</Label>
              <Input
                id="keys-badge-qty"
                type="number"
                min="0"
                value={draft.badgeQty}
                onChange={(e) => handleChange('badgeQty', Number(e.target.value))}
              />
            </div>
            {draft.badgeQty > 0 && (
              <div className="space-y-1.5 md:col-span-3">
                <Label htmlFor="keys-badge-desc">Description badge</Label>
                <Input
                  id="keys-badge-desc"
                  value={draft.badgeDescription}
                  onChange={(e) => handleChange('badgeDescription', e.target.value)}
                  placeholder="ex: Acces parking, Hall..."
                />
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FieldRow
              label="Cles de porte"
              value={
                doorKey ? (
                  <span>{doorKey.quantity} cle{doorKey.quantity > 1 ? 's' : ''}</span>
                ) : (
                  <span className="text-muted-foreground italic">{EMPTY_LABEL}</span>
                )
              }
            />
            <FieldRow
              label="Cles boite aux lettres"
              value={
                mailboxKey ? (
                  <span>{mailboxKey.quantity} cle{mailboxKey.quantity > 1 ? 's' : ''}</span>
                ) : (
                  <span className="text-muted-foreground italic">{EMPTY_LABEL}</span>
                )
              }
            />
            <FieldRow
              label="Badge"
              value={
                badge ? (
                  <span>
                    {badge.quantity} badge{badge.quantity > 1 ? 's' : ''}
                    {badge.description ? ` — ${badge.description}` : ''}
                  </span>
                ) : (
                  <span className="text-muted-foreground italic">{EMPTY_LABEL}</span>
                )
              }
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ─── Composant principal ───────────────────────────────────────────────────────

export function PropertyInfoSections({
  property,
  editable = false,
  onUpdate,
  isUpdating = false,
}: PropertyInfoSectionsProps) {
  const handleUpdate = async (data: UpdatePropertyInput) => {
    if (onUpdate) {
      await onUpdate(data);
    }
  };

  return (
    <div className="space-y-4">
      <PropertySection
        property={property}
        editable={editable}
        onUpdate={handleUpdate}
        isUpdating={isUpdating}
      />
      <EnergySection
        property={property}
        editable={editable}
        onUpdate={handleUpdate}
        isUpdating={isUpdating}
      />
      <KeysSection
        property={property}
        editable={editable}
        onUpdate={handleUpdate}
        isUpdating={isUpdating}
      />
    </div>
  );
}
