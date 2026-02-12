import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';

// Command Handlers
import { CreateInspectionHandler } from './commands/create-inspection';
import { AddRoomHandler } from './commands/add-room';
import { UploadPhoto360Handler } from './commands/upload-photo-360';
import { ReviewAttentionPointHandler } from './commands/review-attention-point';
import { CompleteInspectionHandler } from './commands/complete-inspection';
import { GenerateInspectionPdfHandler } from './commands/generate-inspection-pdf';
import { CreateRoomDescriptionHandler } from './commands/create-room-description';
import { UpdateRoomDescriptionHandler } from './commands/update-room-description';
import { DeleteRoomDescriptionHandler } from './commands/delete-room-description';

// Query Handlers
import { GetInspectionWithHistoryHandler } from './queries/get-inspection-with-history';
import { GetPropertyInspectionsHandler } from './queries/get-property-inspections';
import { GetAttentionPointHistoryHandler } from './queries/get-attention-point-history';
import {
  GetRoomDescriptionsByInspectionHandler,
  GetRoomDescriptionsByPropertyHandler,
} from './queries/get-room-descriptions';

const CommandHandlers = [
  CreateInspectionHandler,
  AddRoomHandler,
  UploadPhoto360Handler,
  ReviewAttentionPointHandler,
  CompleteInspectionHandler,
  GenerateInspectionPdfHandler,
  CreateRoomDescriptionHandler,
  UpdateRoomDescriptionHandler,
  DeleteRoomDescriptionHandler,
];

const QueryHandlers = [
  GetInspectionWithHistoryHandler,
  GetPropertyInspectionsHandler,
  GetAttentionPointHistoryHandler,
  GetRoomDescriptionsByInspectionHandler,
  GetRoomDescriptionsByPropertyHandler,
];

@Module({
  imports: [CqrsModule],
  providers: [...CommandHandlers, ...QueryHandlers],
  exports: [CqrsModule],
})
export class ApplicationModule {}
