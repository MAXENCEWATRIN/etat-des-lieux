import { Module, Global } from '@nestjs/common';
import {
  PROPERTY_REPOSITORY,
  INSPECTION_REPOSITORY,
  ATTENTION_POINT_REPOSITORY,
} from '../../../domain/repositories';
import { DrizzlePropertyRepository } from './property.repository';
import { DrizzleInspectionRepository } from './inspection.repository';
import { DrizzleAttentionPointRepository } from './attention-point.repository';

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
      provide: ATTENTION_POINT_REPOSITORY,
      useClass: DrizzleAttentionPointRepository,
    },
  ],
  exports: [PROPERTY_REPOSITORY, INSPECTION_REPOSITORY, ATTENTION_POINT_REPOSITORY],
})
export class RepositoriesModule {}
