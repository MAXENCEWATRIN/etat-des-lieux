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
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-1">
        {ROOM_TYPE_CONFIGS.map(({ key, label, Icon }) => {
          const count = configMap.get(key) ?? 0;
          const isSelected = count > 0;

          return (
            <button
              key={key}
              type="button"
              onClick={() => handleClick(key)}
              className={`relative flex items-center gap-2 rounded-lg border-2 px-3 py-2 transition-all text-left ${
                isSelected
                  ? 'border-primary bg-primary/10 text-foreground'
                  : 'border-muted bg-background text-muted-foreground hover:border-primary/50'
              }`}
            >
              <Icon className={`h-5 w-5 flex-shrink-0 ${isSelected ? 'text-primary' : ''}`} />
              <span className="text-xs leading-tight flex-1 min-w-0 truncate">{label}</span>
              {isSelected && (
                <span className="flex items-center gap-1 flex-shrink-0">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                    {count}
                  </span>
                  <span
                    onClick={(e) => handleRemove(key, e)}
                    className="flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-destructive-foreground cursor-pointer hover:bg-destructive/80"
                  >
                    <X className="h-3 w-3" />
                  </span>
                </span>
              )}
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
