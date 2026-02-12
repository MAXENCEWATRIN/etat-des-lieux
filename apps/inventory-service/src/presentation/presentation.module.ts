import { Module } from '@nestjs/common';
import { ConfigController } from './controllers/config.controller';
import { PropertiesController } from './controllers/properties.controller';
import { InspectionsController } from './controllers/inspections.controller';
import { AttentionPointsController } from './controllers/attention-points.controller';
import { RoomDescriptionsController } from './controllers/room-descriptions.controller';

@Module({
  controllers: [
    ConfigController,
    PropertiesController,
    InspectionsController,
    AttentionPointsController,
    RoomDescriptionsController,
  ],
})
export class PresentationModule {}
