import {
  Sofa,
  Bed,
  Zap,
  UtensilsCrossed,
  ChefHat,
  Shirt,
  Palette,
  Wrench,
  Package,
  type LucideIcon,
} from 'lucide-react';

export interface FurnitureCategoryConfig {
  code: string;
  label: string;
  Icon: LucideIcon;
}

export const FURNITURE_CATEGORY_CONFIGS: FurnitureCategoryConfig[] = [
  { code: 'MEUBLES', label: 'Meubles', Icon: Sofa },
  { code: 'LITERIE', label: 'Literie', Icon: Bed },
  { code: 'ELECTROMENAGER_MEUBLE', label: 'Électroménager', Icon: Zap },
  { code: 'VAISSELLE', label: 'Vaisselle', Icon: UtensilsCrossed },
  { code: 'USTENSILES_CUISINE', label: 'Ustensiles cuisine', Icon: ChefHat },
  { code: 'LINGE', label: 'Linge', Icon: Shirt },
  { code: 'DECORATION', label: 'Décoration', Icon: Palette },
  { code: 'ACCESSOIRES', label: 'Accessoires', Icon: Wrench },
  { code: 'AUTRE', label: 'Autre', Icon: Package },
];

export const FURNITURE_CATEGORY_MAP: Record<string, FurnitureCategoryConfig> =
  Object.fromEntries(
    FURNITURE_CATEGORY_CONFIGS.map((config) => [config.code, config]),
  );

export const FURNITURE_CONDITION_LABELS: Record<string, string> = {
  BON: 'Bon état',
  USAGE: 'Usagé',
  DEGRADE: 'Dégradé',
  HORS_SERVICE: 'Hors service',
  ABSENT: 'Absent',
  NON_VERIFIE: 'Non vérifié',
};

export const FURNITURE_CONDITION_COLORS: Record<string, string> = {
  BON: 'bg-green-100 text-green-800',
  USAGE: 'bg-yellow-100 text-yellow-800',
  DEGRADE: 'bg-orange-100 text-orange-800',
  HORS_SERVICE: 'bg-red-100 text-red-800',
  ABSENT: 'bg-red-200 text-red-900',
  NON_VERIFIE: 'bg-gray-100 text-gray-600',
};
