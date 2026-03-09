import { useQuery } from '@tanstack/react-query';
import { furnitureApi } from '../api/furniture.api';

export const furnitureAssessmentKeys = {
  all: ['furniture-assessments'] as const,
  byRoom: (inspectionId: string, roomId: string) =>
    [...furnitureAssessmentKeys.all, inspectionId, roomId] as const,
};

export function useRoomFurnitureAssessments(
  inspectionId: string,
  roomId: string,
) {
  return useQuery({
    queryKey: furnitureAssessmentKeys.byRoom(inspectionId, roomId),
    queryFn: () => furnitureApi.getRoomAssessments(inspectionId, roomId),
    enabled: !!inspectionId && !!roomId,
  });
}
