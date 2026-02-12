import { useState, useMemo } from 'react';
import { FileAudio } from 'lucide-react';
import { useQueries } from '@tanstack/react-query';
import { roomDescriptionsApi } from '../api/room-descriptions.api';
import { roomDescriptionKeys } from '../hooks/useRoomDescriptions';
import { RoomDescriptionCard } from './RoomDescriptionCard';
import { RoomDescriptionDetail } from './RoomDescriptionDetail';
import type { RoomDescription } from '@shared/types/room-description.types';

interface RoomDescriptionsListProps {
  propertyIds: string[];
  selectedPropertyId?: string | null;
  selectedRoom?: string | null;
}

export function RoomDescriptionsList({
  propertyIds,
  selectedPropertyId,
  selectedRoom,
}: RoomDescriptionsListProps) {
  const [selectedDescription, setSelectedDescription] = useState<RoomDescription | null>(null);

  const queries = useQueries({
    queries: propertyIds.map((propertyId) => ({
      queryKey: roomDescriptionKeys.listByProperty(propertyId),
      queryFn: () => roomDescriptionsApi.getByProperty(propertyId),
      enabled: propertyIds.length > 0,
    })),
  });

  const allDescriptions: RoomDescription[] = useMemo(() => {
    return queries
      .filter((q) => q.data)
      .flatMap((q) => q.data!)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [queries]);

  const filteredDescriptions = useMemo(() => {
    let filtered = allDescriptions;

    if (selectedPropertyId) {
      // Filter by matching inspectionId from descriptions that belong to this property
      // Since descriptions are already fetched per property, we filter by which query they came from
      const propertyIndex = propertyIds.indexOf(selectedPropertyId);
      if (propertyIndex >= 0 && queries[propertyIndex]?.data) {
        const propertyDescriptionIds = new Set(queries[propertyIndex].data!.map((d) => d.id));
        filtered = filtered.filter((d) => propertyDescriptionIds.has(d.id));
      }
    }

    if (selectedRoom) {
      filtered = filtered.filter((d) => d.roomName === selectedRoom);
    }

    return filtered;
  }, [allDescriptions, selectedPropertyId, selectedRoom, propertyIds, queries]);

  if (filteredDescriptions.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <FileAudio className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-semibold">Descriptions audio</h2>
        <span className="text-sm text-muted-foreground">({filteredDescriptions.length})</span>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredDescriptions.map((desc) => (
          <RoomDescriptionCard
            key={desc.id}
            description={desc}
            onClick={() => setSelectedDescription(desc)}
          />
        ))}
      </div>

      {selectedDescription && (
        <RoomDescriptionDetail
          description={selectedDescription}
          isOpen={true}
          onClose={() => setSelectedDescription(null)}
        />
      )}
    </div>
  );
}
