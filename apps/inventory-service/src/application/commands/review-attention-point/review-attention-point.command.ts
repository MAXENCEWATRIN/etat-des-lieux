import { PointStatus } from '@inventory-poc/shared-kernel';

export class ReviewAttentionPointCommand {
  constructor(
    public readonly inspectionId: string,
    public readonly attentionPointId: string,
    public readonly newStatus: PointStatus,
    public readonly audioBuffer: Buffer | null = null,
    public readonly textInput: string | null = null,
    public readonly photos360Ids: string[] = [],
  ) {
    // Either audio or text must be provided
    if (!audioBuffer && !textInput) {
      throw new Error('Either audioBuffer or textInput must be provided');
    }
  }
}
