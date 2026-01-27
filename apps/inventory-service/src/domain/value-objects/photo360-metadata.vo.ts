import { ValueObject, ValidationException } from '@inventory-poc/ddd-building-blocks';

interface Photo360MetadataProps extends Record<string, unknown> {
  storageUrl: string;
  thumbnailUrl: string | null;
  capturedAt: Date;
  fileSize: number;
  exifData: Record<string, unknown> | null;
}

export class Photo360Metadata extends ValueObject<Photo360MetadataProps> {
  private constructor(props: Photo360MetadataProps) {
    super(props);
  }

  static create(
    storageUrl: string,
    thumbnailUrl: string | null,
    capturedAt: Date,
    fileSize: number,
    exifData: Record<string, unknown> | null = null,
  ): Photo360Metadata {
    Photo360Metadata.validate(storageUrl, capturedAt, fileSize);

    return new Photo360Metadata({
      storageUrl,
      thumbnailUrl,
      capturedAt: new Date(capturedAt.getTime()),
      fileSize,
      exifData,
    });
  }

  private static validate(
    storageUrl: string,
    capturedAt: Date,
    fileSize: number,
  ): void {
    const errors: string[] = [];

    if (!storageUrl || storageUrl.trim().length === 0) {
      errors.push('Storage URL is required');
    }

    if (!(capturedAt instanceof Date) || isNaN(capturedAt.getTime())) {
      errors.push('Invalid capture date');
    }

    if (fileSize < 0) {
      errors.push('File size must be positive');
    }

    if (errors.length > 0) {
      throw new ValidationException(`Invalid photo metadata: ${errors.join(', ')}`);
    }
  }

  get storageUrl(): string {
    return this.props.storageUrl;
  }

  get thumbnailUrl(): string | null {
    return this.props.thumbnailUrl;
  }

  get capturedAt(): Date {
    return new Date(this.props.capturedAt.getTime());
  }

  get fileSize(): number {
    return this.props.fileSize;
  }

  get exifData(): Record<string, unknown> | null {
    return this.props.exifData ? { ...this.props.exifData } : null;
  }
}
