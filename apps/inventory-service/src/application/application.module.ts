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
import { FinalizeRoomHandler } from './commands/finalize-room';
import { FreezeRoomHandler } from './commands/freeze-room';

// Query Handlers
import { GetInspectionWithHistoryHandler } from './queries/get-inspection-with-history';
import { GetPropertyInspectionsHandler } from './queries/get-property-inspections';
import { GetAttentionPointHistoryHandler } from './queries/get-attention-point-history';
import {
  GetRoomDescriptionsByInspectionHandler,
  GetRoomDescriptionsByPropertyHandler,
} from './queries/get-room-descriptions';
import { GetRoomDetailHandler } from './queries/get-room-detail';
import { GetInspectionReportHandler } from './queries/get-inspection-report';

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
  FinalizeRoomHandler,
  FreezeRoomHandler,
];

const QueryHandlers = [
  GetInspectionWithHistoryHandler,
  GetPropertyInspectionsHandler,
  GetAttentionPointHistoryHandler,
  GetRoomDescriptionsByInspectionHandler,
  GetRoomDescriptionsByPropertyHandler,
  GetRoomDetailHandler,
  GetInspectionReportHandler,
];

@Module({
  imports: [CqrsModule],
  providers: [...CommandHandlers, ...QueryHandlers],
  exports: [CqrsModule],
})
export class ApplicationModule {}
