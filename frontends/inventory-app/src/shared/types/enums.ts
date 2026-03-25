export enum InspectionType {
  ENTRY = 'ENTRY',
  EXIT = 'EXIT',
}

export enum InspectionStatus {
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  SIGNED = 'SIGNED',
}

export enum RoomType {
  KITCHEN = 'KITCHEN',
  LIVING_ROOM = 'LIVING_ROOM',
  DINING_ROOM = 'DINING_ROOM',
  BEDROOM = 'BEDROOM',
  OFFICE = 'OFFICE',
  BATHROOM = 'BATHROOM',
  SHOWER_ROOM = 'SHOWER_ROOM',
  TOILET = 'TOILET',
  BATHROOM_WITH_TOILET = 'BATHROOM_WITH_TOILET',
  BALCONY_TERRACE = 'BALCONY_TERRACE',
  ENTRANCE = 'ENTRANCE',
  STORAGE_ROOM = 'STORAGE_ROOM',
  UTILITY_ROOM = 'UTILITY_ROOM',
  LOGGIA = 'LOGGIA',
}

export const ElementConditionLabels: Record<string, string> = {
  BON: 'Bon état',
  USAGE: 'Usure normale',
  DEGRADE: 'Dégradé',
  HORS_SERVICE: 'Hors service',
  NON_VERIFIE: 'Non vérifié',
};
