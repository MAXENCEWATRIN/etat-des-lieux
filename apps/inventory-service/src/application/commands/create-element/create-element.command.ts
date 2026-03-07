import { ElementCondition } from '../../../domain/value-objects';

export class CreateElementCommand {
  constructor(
    public readonly inspectionId: string,
    public readonly roomId: string,
    public readonly natureId: string,
    public readonly typeId: string,
    public readonly condition: ElementCondition,
    public readonly description: string,
  ) {}
}
