export interface UploadResult {
  url: string;
  key: string;
  size: number;
}

export interface IStorageService {
  /**
   * Upload a file to storage
   * @param key - Storage key (path)
   * @param buffer - File buffer
   * @param contentType - MIME type
   * @returns Upload result with URL and metadata
   */
  upload(key: string, buffer: Buffer, contentType: string): Promise<UploadResult>;

  /**
   * Download a file from storage
   * @param key - Storage key
   * @returns File buffer
   */
  download(key: string): Promise<Buffer>;

  /**
   * Delete a file from storage
   * @param key - Storage key
   */
  delete(key: string): Promise<void>;

  /**
   * Generate a signed URL for temporary access
   * @param key - Storage key
   * @param expiresInSeconds - URL expiration time
   * @returns Signed URL
   */
  getSignedUrl(key: string, expiresInSeconds?: number): Promise<string>;

  /**
   * Check if a file exists
   * @param key - Storage key
   */
  exists(key: string): Promise<boolean>;
}

export const STORAGE_SERVICE = Symbol('IStorageService');

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
] as const;

export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

export function isAllowedImageMimeType(mimeType: string): mimeType is AllowedImageMimeType {
  return ALLOWED_IMAGE_MIME_TYPES.includes(mimeType as AllowedImageMimeType);
}
