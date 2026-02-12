export class GetRoomDescriptionsByInspectionQuery {
  constructor(public readonly inspectionId: string) {}
}

export class GetRoomDescriptionsByPropertyQuery {
  constructor(public readonly propertyId: string) {}
}
