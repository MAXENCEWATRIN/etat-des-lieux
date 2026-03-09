export class SavePropertyFurnitureCommand {
  constructor(
    public readonly propertyId: string,
    public readonly items: Array<{
      roomType: string;
      roomIndex: number;
      catalogItemId?: string;
      customLabel?: string;
      expectedQuantity: number;
    }>,
  ) {}
}
