import { Module } from '@nestjs/common';
import { ConfigController } from './controllers/config.controller';
import { PropertiesController } from './controllers/properties.controller';
import { InspectionsController } from './controllers/inspections.controller';
import { RoomDescriptionsController } from './controllers/room-descriptions.controller';
import { ElementsController } from './controllers/elements.controller';

@Module({
  controllers: [
    ConfigController,
    PropertiesController,
    InspectionsController,
    RoomDescriptionsController,
    ElementsController,
  ],
})
export class PresentationModule {}
