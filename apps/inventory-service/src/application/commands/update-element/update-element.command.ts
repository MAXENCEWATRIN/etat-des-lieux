import { ElementCondition } from '../../../domain/value-objects';

export class UpdateElementCommand {
  constructor(
    public readonly elementId: string,
    public readonly condition?: ElementCondition,
    public readonly description?: string,
  ) {}
}
