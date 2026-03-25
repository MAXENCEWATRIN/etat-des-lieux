import type { IconType } from 'react-icons';
import {
  MdKitchen,
  MdWeekend,
  MdTableRestaurant,
  MdKingBed,
  MdLaptop,
  MdBathtub,
  MdShower,
  MdWc,
  MdBathroom,
  MdBalcony,
  MdDoorFront,
  MdStorage,
  MdWarehouse,
  MdDeck,
} from 'react-icons/md';
import { RoomType } from '@shared/types/enums';

export interface RoomTypeConfig {
  key: RoomType;
  label: string;
  Icon: IconType;
}

export const ROOM_TYPE_CONFIGS: RoomTypeConfig[] = [
  { key: RoomType.KITCHEN, label: 'Cuisine', Icon: MdKitchen },
  { key: RoomType.LIVING_ROOM, label: 'Salon', Icon: MdWeekend },
  { key: RoomType.DINING_ROOM, label: 'Salle à manger', Icon: MdTableRestaurant },
  { key: RoomType.BEDROOM, label: 'Chambre', Icon: MdKingBed },
  { key: RoomType.OFFICE, label: 'Bureau', Icon: MdLaptop },
  { key: RoomType.BATHROOM, label: 'Salle de bain', Icon: MdBathtub },
  { key: RoomType.SHOWER_ROOM, label: 'Salle de douche', Icon: MdShower },
  { key: RoomType.TOILET, label: 'WC', Icon: MdWc },
  { key: RoomType.BATHROOM_WITH_TOILET, label: 'Salle de bain avec WC', Icon: MdBathroom },
  { key: RoomType.BALCONY_TERRACE, label: 'Balcon / Terrasse', Icon: MdBalcony },
  { key: RoomType.ENTRANCE, label: 'Entrée', Icon: MdDoorFront },
  { key: RoomType.STORAGE_ROOM, label: 'Cagibi', Icon: MdStorage },
  { key: RoomType.UTILITY_ROOM, label: 'Cellier', Icon: MdWarehouse },
  { key: RoomType.LOGGIA, label: 'Loggia', Icon: MdDeck },
];

export const ROOM_TYPE_MAP: Record<RoomType, RoomTypeConfig> = Object.fromEntries(
  ROOM_TYPE_CONFIGS.map((config) => [config.key, config]),
) as Record<RoomType, RoomTypeConfig>;
