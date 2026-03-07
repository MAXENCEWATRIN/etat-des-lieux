import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { eq } from 'drizzle-orm';
import { ValidationException } from '@inventory-poc/ddd-building-blocks';
import { UploadElementPhotoCommand } from './upload-element-photo.command';
import {
  IElementRepository,
  ELEMENT_REPOSITORY,
} from '../../../domain/repositories';
import { ElementId } from '../../../domain/identifiers';
import { ElementNotFoundException } from '../../../domain/exceptions';
import {
  IStorageService,
  STORAGE_SERVICE,
  isAllowedImageMimeType,
} from '../../../infrastructure/services/storage/storage.interface';
import { DRIZZLE_DB } from '../../../infrastructure/persistence/drizzle/drizzle.module';
import * as schema from '../../../infrastructure/persistence/drizzle/schema';

const MAX_PHOTOS_PER_ELEMENT = 3;

interface UploadElementPhotoResult {
  photoId: string;
  storageUrl: string;
}

@CommandHandler(UploadElementPhotoCommand)
export class UploadElementPhotoHandler
  implements ICommandHandler<UploadElementPhotoCommand, UploadElementPhotoResult>
{
  constructor(
    @Inject(ELEMENT_REPOSITORY)
    private readonly elementRepository: IElementRepository,
    @Inject(STORAGE_SERVICE)
    private readonly storageService: IStorageService,
    @Inject(DRIZZLE_DB)
    private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  async execute(command: UploadElementPhotoCommand): Promise<UploadElementPhotoResult> {
    if (!isAllowedImageMimeType(command.contentType)) {
      throw new ValidationException(
        `Invalid file type: ${command.contentType}. Allowed types: JPEG, PNG, WebP, HEIC, HEIF`,
      );
    }

    const elementId = ElementId.fromString(command.elementId);
    const element = await this.elementRepository.findById(elementId);
    if (!element) {
      throw new ElementNotFoundException(command.elementId);
    }

    // Check max photos limit
    const existingPhotos = await this.db
      .select()
      .from(schema.elementPhotos)
      .where(eq(schema.elementPhotos.elementId, command.elementId));

    if (existingPhotos.length >= MAX_PHOTOS_PER_ELEMENT) {
      throw new ValidationException(
        `Maximum ${MAX_PHOTOS_PER_ELEMENT} photos per element. This element already has ${existingPhotos.length}.`,
      );
    }

    // Generate storage key
    const fileExtension = this.getFileExtension(command.originalFileName, command.contentType);
    const photoId = crypto.randomUUID();
    const storageKey = `inspections/${element.inspectionId}/rooms/${element.roomId}/elements/${command.elementId}/photos/${photoId}${fileExtension}`;

    // Upload to storage
    const uploadResult = await this.storageService.upload(
      storageKey,
      command.fileBuffer,
      command.contentType,
    );

    // Insert photo record
    await this.db.insert(schema.elementPhotos).values({
      id: photoId,
      elementId: command.elementId,
      storageUrl: uploadResult.url,
      thumbnailUrl: null,
      fileSize: uploadResult.size,
    });

    return {
      photoId,
      storageUrl: uploadResult.url,
    };
  }

  private getFileExtension(fileName: string, contentType: string): string {
    const extensionFromName = fileName.includes('.')
      ? fileName.slice(fileName.lastIndexOf('.'))
      : '';

    if (extensionFromName) {
      return extensionFromName.toLowerCase();
    }

    const mimeToExt: Record<string, string> = {
      'image/jpeg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp',
      'image/heic': '.heic',
      'image/heif': '.heif',
    };

    return mimeToExt[contentType] ?? '.jpg';
  }
}
