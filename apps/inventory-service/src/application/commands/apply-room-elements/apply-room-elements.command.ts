export interface ApplyElementAction {
  action: 'create' | 'update' | 'delete';
  /** For 'update' and 'delete': the existing element ID */
  elementId?: string;
  /** For 'create' and 'update' */
  natureCode?: string;
  typeCode?: string;
  condition?: string;
  description?: string;
}

export class ApplyRoomElementsCommand {
  constructor(
    public readonly inspectionId: string,
    public readonly roomId: string,
    public readonly elements: ApplyElementAction[],
    public readonly consolidationText: string,
  ) {}
}
