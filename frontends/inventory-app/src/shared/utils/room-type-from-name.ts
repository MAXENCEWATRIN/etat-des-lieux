import { RoomType } from '@shared/types/enums';
import { ROOM_TYPE_CONFIGS } from '@shared/constants/room-types';

const ROOM_NAME_ALIASES: Record<string, RoomType> = {
  toilettes: RoomType.TOILET,
  toilette: RoomType.TOILET,
  'salle d\'eau': RoomType.SHOWER_ROOM,
  séjour: RoomType.LIVING_ROOM,
  sejour: RoomType.LIVING_ROOM,
  terrasse: RoomType.BALCONY_TERRACE,
  balcon: RoomType.BALCONY_TERRACE,
  'entrée': RoomType.ENTRANCE,
  entree: RoomType.ENTRANCE,
  hall: RoomType.ENTRANCE,
  vestibule: RoomType.ENTRANCE,
  cagibi: RoomType.STORAGE_ROOM,
  'débarras': RoomType.STORAGE_ROOM,
  debarras: RoomType.STORAGE_ROOM,
  cellier: RoomType.UTILITY_ROOM,
  loggia: RoomType.LOGGIA,
};

export function getRoomTypeFromName(name: string): RoomType | null {
  const normalized = name.toLowerCase().trim();

  // Check aliases first
  for (const [alias, roomType] of Object.entries(ROOM_NAME_ALIASES)) {
    if (normalized.startsWith(alias)) {
      return roomType;
    }
  }

  // Then check config labels
  for (const config of ROOM_TYPE_CONFIGS) {
    if (normalized.startsWith(config.label.toLowerCase())) {
      return config.key;
    }
  }
  return null;
}
