export enum InspectionType {
  ENTRY = 'ENTRY',
  EXIT = 'EXIT',
}

export enum InspectionStatus {
  DRAFT = 'DRAFT',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  SIGNED = 'SIGNED',
}

export enum PointStatus {
  OPEN = 'OPEN',
  STABLE = 'STABLE',
  IMPROVED = 'IMPROVED',
  WORSENED = 'WORSENED',
  CLOSED = 'CLOSED',
}

export enum PointCategory {
  DEGRADATION = 'DEGRADATION',
  EQUIPMENT = 'EQUIPMENT',
  CLEANLINESS = 'CLEANLINESS',
  OTHER = 'OTHER',
}
