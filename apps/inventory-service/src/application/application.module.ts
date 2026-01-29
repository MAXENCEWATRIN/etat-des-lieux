import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';

// Command Handlers
import { CreateInspectionHandler } from './commands/create-inspection';
import { AddRoomHandler } from './commands/add-room';
import { UploadPhoto360Handler } from './commands/upload-photo-360';
import { ReviewAttentionPointHandler } from './commands/review-attention-point';
import { CompleteInspectionHandler } from './commands/complete-inspection';
import { GenerateInspectionPdfHandler } from './commands/generate-inspection-pdf';

// Query Handlers
import { GetInspectionWithHistoryHandler } from './queries/get-inspection-with-history';
import { GetPropertyInspectionsHandler } from './queries/get-property-inspections';
import { GetAttentionPointHistoryHandler } from './queries/get-attention-point-history';

const CommandHandlers = [
  CreateInspectionHandler,
  AddRoomHandler,
  UploadPhoto360Handler,
  ReviewAttentionPointHandler,
  CompleteInspectionHandler,
  GenerateInspectionPdfHandler,
];

const QueryHandlers = [
  GetInspectionWithHistoryHandler,
  GetPropertyInspectionsHandler,
  GetAttentionPointHistoryHandler,
];

@Module({
  imports: [CqrsModule],
  providers: [...CommandHandlers, ...QueryHandlers],
  exports: [CqrsModule],
})
export class ApplicationModule {}
