import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';

// Command Handlers
import { CreateInspectionHandler } from './commands/create-inspection';
import { AddRoomHandler } from './commands/add-room';
import { UploadPhoto360Handler } from './commands/upload-photo-360';
import { CompleteInspectionHandler } from './commands/complete-inspection';
import { GenerateInspectionPdfHandler } from './commands/generate-inspection-pdf';
import { CreateRoomDescriptionHandler } from './commands/create-room-description';
import { UpdateRoomDescriptionHandler } from './commands/update-room-description';
import { DeleteRoomDescriptionHandler } from './commands/delete-room-description';
import { FinalizeRoomHandler } from './commands/finalize-room';
import { FreezeRoomHandler } from './commands/freeze-room';
import { CreateElementHandler } from './commands/create-element';
import { UpdateElementHandler } from './commands/update-element';
import { DeleteElementHandler } from './commands/delete-element';
import { UploadElementPhotoHandler } from './commands/upload-element-photo';
import { ApplyRoomElementsHandler } from './commands/apply-room-elements';
import { CancelRoomFinalizeHandler } from './commands/cancel-room-finalize';
import { SavePropertyFurnitureHandler } from './commands/save-property-furniture';
import { UpsertFurnitureAssessmentHandler } from './commands/upsert-furniture-assessment';
import { SendSignatureRequestHandler } from './commands/send-signature-request';
import { SubmitTenantSignatureHandler } from './commands/submit-tenant-signature';
import { CancelSignatureHandler } from './commands/cancel-signature';
import { ResendSignatureLinkHandler } from './commands/resend-signature-link';

// Query Handlers
import { GetInspectionWithHistoryHandler } from './queries/get-inspection-with-history';
import { GetPropertyInspectionsHandler } from './queries/get-property-inspections';
import {
  GetRoomDescriptionsByInspectionHandler,
  GetRoomDescriptionsByPropertyHandler,
} from './queries/get-room-descriptions';
import { GetRoomDetailHandler } from './queries/get-room-detail';
import { GetInspectionReportHandler } from './queries/get-inspection-report';
import { GetElementsByRoomHandler } from './queries/get-elements-by-room';
import { GetElementReferencesHandler } from './queries/get-element-references';
import { GetFurnitureCatalogHandler } from './queries/get-furniture-catalog';
import { GetPropertyFurnitureHandler } from './queries/get-property-furniture';
import { GetRoomFurnitureAssessmentsHandler } from './queries/get-room-furniture-assessments';
import { GetSignatureByTokenHandler } from './queries/get-signature-by-token';
import { GetSignatureStatusHandler } from './queries/get-signature-status';

const CommandHandlers = [
  CreateInspectionHandler,
  AddRoomHandler,
  UploadPhoto360Handler,
  CompleteInspectionHandler,
  GenerateInspectionPdfHandler,
  CreateRoomDescriptionHandler,
  UpdateRoomDescriptionHandler,
  DeleteRoomDescriptionHandler,
  FinalizeRoomHandler,
  FreezeRoomHandler,
  CreateElementHandler,
  UpdateElementHandler,
  DeleteElementHandler,
  UploadElementPhotoHandler,
  ApplyRoomElementsHandler,
  CancelRoomFinalizeHandler,
  SavePropertyFurnitureHandler,
  UpsertFurnitureAssessmentHandler,
  SendSignatureRequestHandler,
  SubmitTenantSignatureHandler,
  CancelSignatureHandler,
  ResendSignatureLinkHandler,
];

const QueryHandlers = [
  GetInspectionWithHistoryHandler,
  GetPropertyInspectionsHandler,
  GetRoomDescriptionsByInspectionHandler,
  GetRoomDescriptionsByPropertyHandler,
  GetRoomDetailHandler,
  GetInspectionReportHandler,
  GetElementsByRoomHandler,
  GetElementReferencesHandler,
  GetFurnitureCatalogHandler,
  GetPropertyFurnitureHandler,
  GetRoomFurnitureAssessmentsHandler,
  GetSignatureByTokenHandler,
  GetSignatureStatusHandler,
];

@Module({
  imports: [CqrsModule],
  providers: [...CommandHandlers, ...QueryHandlers],
  exports: [CqrsModule],
})
export class ApplicationModule {}
