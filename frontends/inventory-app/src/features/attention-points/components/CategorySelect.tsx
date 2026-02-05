import {
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@shared/components/ui';
import { PointCategory } from '@shared/types/enums';

interface CategorySelectProps {
  value: PointCategory | '';
  onChange: (category: PointCategory) => void;
  disabled?: boolean;
}

const CATEGORY_OPTIONS = [
  { value: PointCategory.DEGRADATION, label: 'Degradation' },
  { value: PointCategory.EQUIPMENT, label: 'Equipement' },
  { value: PointCategory.CLEANLINESS, label: 'Proprete' },
  { value: PointCategory.OTHER, label: 'Autre' },
];

export function CategorySelect({
  value,
  onChange,
  disabled = false,
}: CategorySelectProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor="category">Categorie</Label>
      <Select
        value={value}
        onValueChange={(val) => onChange(val as PointCategory)}
        disabled={disabled}
      >
        <SelectTrigger id="category">
          <SelectValue placeholder="Selectionnez une categorie" />
        </SelectTrigger>
        <SelectContent>
          {CATEGORY_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
