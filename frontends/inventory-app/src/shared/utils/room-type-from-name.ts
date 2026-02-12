import { RoomType } from '@shared/types/enums';
import { ROOM_TYPE_CONFIGS } from '@shared/constants/room-types';

export function getRoomTypeFromName(name: string): RoomType | null {
  const normalized = name.toLowerCase().trim();
  for (const config of ROOM_TYPE_CONFIGS) {
    if (normalized.startsWith(config.label.toLowerCase())) {
      return config.key;
    }
  }
  return null;
}
