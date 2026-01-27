import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { ValidationException } from '@inventory-poc/ddd-building-blocks';
import { UploadPhoto360Command } from './upload-photo-360.command';
import {
  IInspectionRepository,
  INSPECTION_REPOSITORY,
} from '../../../domain/repositories';
import { InspectionId, RoomId, Photo360Id } from '../../../domain/identifiers';
import { Photo360Metadata } from '../../../domain/value-objects';
import { InspectionNotFoundException } from '../../../domain/exceptions';
import {
  IStorageService,
  STORAGE_SERVICE,
  isAllowedImageMimeType,
} from '../../../infrastructure/services/storage/storage.interface';

interface UploadPhoto360Result {
  photoId: string;
  storageUrl: string;
}

@CommandHandler(UploadPhoto360Command)
export class UploadPhoto360Handler
  implements ICommandHandler<UploadPhoto360Command, UploadPhoto360Result>
{
  constructor(
    @Inject(INSPECTION_REPOSITORY)
    private readonly inspectionRepository: IInspectionRepository,
    @Inject(STORAGE_SERVICE)
    private readonly storageService: IStorageService,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: UploadPhoto360Command): Promise<UploadPhoto360Result> {
    // Validate MIME type
    if (!isAllowedImageMimeType(command.contentType)) {
      throw new ValidationException(
        `Invalid file type: ${command.contentType}. Allowed types: JPEG, PNG, WebP, HEIC, HEIF`,
      );
    }

    const inspectionId = InspectionId.fromString(command.inspectionId);
    const roomId = RoomId.fromString(command.roomId);

    // Retrieve inspection
    const inspection = await this.inspectionRepository.findById(inspectionId);
    if (!inspection) {
      throw new InspectionNotFoundException(command.inspectionId);
    }

    // Verify room exists
    const room = inspection.getRoom(roomId);
    if (!room) {
      throw new ValidationException(`Room ${command.roomId} not found in inspection`);
    }

    // Generate photo ID and storage key
    const photoId = Photo360Id.create();
    const fileExtension = this.getFileExtension(command.originalFileName, command.contentType);
    const storageKey = `inspections/${command.inspectionId}/rooms/${command.roomId}/photos/${photoId.value}${fileExtension}`;

    // Upload to storage
    const uploadResult = await this.storageService.upload(
      storageKey,
      command.fileBuffer,
      command.contentType,
    );

    // Create metadata
    const metadata = Photo360Metadata.create(
      uploadResult.url,
      null, // thumbnailUrl - can be generated asynchronously
      new Date(),
      uploadResult.size,
    );

    // Add photo to room via aggregate
    inspection.addPhoto360ToRoom(roomId, photoId, metadata);

    // Persist
    await this.inspectionRepository.save(inspection);

    // Publish events
    inspection.domainEvents.forEach((event) => this.eventBus.publish(event));

    return {
      photoId: photoId.value,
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

    // Fallback based on content type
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
