import { X } from 'lucide-react';
import { ROOM_TYPE_CONFIGS } from '@shared/constants/room-types';
import { RoomType } from '@shared/types/enums';
import type { RoomConfig } from '@shared/types/property.types';

interface RoomPickerProps {
  value: RoomConfig[];
  onChange: (configs: RoomConfig[]) => void;
}

export function RoomPicker({ value, onChange }: RoomPickerProps) {
  const configMap = new Map(value.map((c) => [c.type, c.count]));

  const handleClick = (key: RoomType) => {
    const current = configMap.get(key) ?? 0;
    const updated = value.filter((c) => c.type !== key);
    updated.push({ type: key, count: current + 1 });
    onChange(updated);
  };

  const handleRemove = (key: RoomType, e: React.MouseEvent) => {
    e.stopPropagation();
    const current = configMap.get(key) ?? 0;
    if (current <= 1) {
      onChange(value.filter((c) => c.type !== key));
    } else {
      onChange(value.map((c) => (c.type === key ? { ...c, count: c.count - 1 } : c)));
    }
  };

  const totalRooms = value.reduce((sum, c) => sum + c.count, 0);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
        {ROOM_TYPE_CONFIGS.map(({ key, label, Icon }) => {
          const count = configMap.get(key) ?? 0;
          const isSelected = count > 0;

          return (
            <button
              key={key}
              type="button"
              onClick={() => handleClick(key)}
              className={`relative flex flex-col items-center gap-1 rounded-lg border-2 p-3 transition-all ${
                isSelected
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-muted bg-background text-muted-foreground hover:border-primary/50'
              }`}
            >
              {isSelected && (
                <>
                  <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary-foreground text-primary text-xs font-bold">
                    {count}
                  </span>
                  <span
                    onClick={(e) => handleRemove(key, e)}
                    className="absolute -top-2 -left-2 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-destructive-foreground cursor-pointer hover:bg-destructive/80"
                  >
                    <X className="h-3 w-3" />
                  </span>
                </>
              )}
              <Icon className="h-6 w-6" />
              <span className="text-xs text-center leading-tight">{label}</span>
            </button>
          );
        })}
      </div>
      <p className="text-sm text-muted-foreground">
        {totalRooms} piece{totalRooms !== 1 ? 's' : ''} configuree{totalRooms !== 1 ? 's' : ''}
      </p>
    </div>
  );
}
