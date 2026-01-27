import { Module } from '@nestjs/common';
import { ConfigController } from './controllers/config.controller';
import { PropertiesController } from './controllers/properties.controller';
import { InspectionsController } from './controllers/inspections.controller';
import { AttentionPointsController } from './controllers/attention-points.controller';

@Module({
  controllers: [
    ConfigController,
    PropertiesController,
    InspectionsController,
    AttentionPointsController,
  ],
})
export class PresentationModule {}
