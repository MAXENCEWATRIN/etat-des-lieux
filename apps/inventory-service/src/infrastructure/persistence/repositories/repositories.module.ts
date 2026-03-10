import { Module, Global } from '@nestjs/common';
import {
  PROPERTY_REPOSITORY,
  INSPECTION_REPOSITORY,
  ROOM_DESCRIPTION_REPOSITORY,
  ELEMENT_REPOSITORY,
  ELEMENT_REFERENCE_REPOSITORY,
  FURNITURE_REFERENCE_REPOSITORY,
  FURNITURE_ITEM_REPOSITORY,
  SIGNATURE_REQUEST_REPOSITORY,
} from '../../../domain/repositories';
import { DrizzlePropertyRepository } from './property.repository';
import { DrizzleInspectionRepository } from './inspection.repository';
import { DrizzleRoomDescriptionRepository } from './room-description.repository';
import { DrizzleElementRepository } from './element.repository';
import { DrizzleElementReferenceRepository } from './element-reference.repository';
import { DrizzleFurnitureReferenceRepository } from './furniture-reference.repository';
import { DrizzleFurnitureItemRepository } from './furniture-item.repository';
import { DrizzleSignatureRequestRepository } from './drizzle-signature-request.repository';

@Global()
@Module({
  providers: [
    {
      provide: PROPERTY_REPOSITORY,
      useClass: DrizzlePropertyRepository,
    },
    {
      provide: INSPECTION_REPOSITORY,
      useClass: DrizzleInspectionRepository,
    },
    {
      provide: ROOM_DESCRIPTION_REPOSITORY,
      useClass: DrizzleRoomDescriptionRepository,
    },
    {
      provide: ELEMENT_REPOSITORY,
      useClass: DrizzleElementRepository,
    },
    {
      provide: ELEMENT_REFERENCE_REPOSITORY,
      useClass: DrizzleElementReferenceRepository,
    },
    {
      provide: FURNITURE_REFERENCE_REPOSITORY,
      useClass: DrizzleFurnitureReferenceRepository,
    },
    {
      provide: FURNITURE_ITEM_REPOSITORY,
      useClass: DrizzleFurnitureItemRepository,
    },
    {
      provide: SIGNATURE_REQUEST_REPOSITORY,
      useClass: DrizzleSignatureRequestRepository,
    },
  ],
  exports: [
    PROPERTY_REPOSITORY,
    INSPECTION_REPOSITORY,
    ROOM_DESCRIPTION_REPOSITORY,
    ELEMENT_REPOSITORY,
    ELEMENT_REFERENCE_REPOSITORY,
    FURNITURE_REFERENCE_REPOSITORY,
    FURNITURE_ITEM_REPOSITORY,
    SIGNATURE_REQUEST_REPOSITORY,
  ],
})
export class RepositoriesModule {}
