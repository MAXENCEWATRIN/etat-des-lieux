import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsOptional,
  IsUUID,
  IsDateString,
  IsNumber,
  IsArray,
  IsIn,
  ValidateNested,
  Min,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { InspectionType, InspectionStatus } from '@inventory-poc/shared-kernel';
import { ElementCondition } from '../../domain/value-objects';

export class CreateInspectionDto {
  @ApiProperty({ description: 'Property ID' })
  @IsUUID()
  @IsNotEmpty()
  propertyId!: string;

  @ApiProperty({ enum: InspectionType, description: 'Inspection type (ENTRY or EXIT)' })
  @IsEnum(InspectionType)
  type!: InspectionType;

  @ApiPropertyOptional({ description: 'Scheduled date for the inspection' })
  @IsOptional()
  @IsDateString()
  scheduledDate?: string;
}

export class AddRoomDto {
  @ApiProperty({ description: 'Room name' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;

  @ApiPropertyOptional({ description: 'Order index for room display' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  orderIndex?: number;
}

export class CreateInspectionResponseDto {
  @ApiProperty({ description: 'Created inspection ID' })
  inspectionId!: string;
}

export class AddRoomResponseDto {
  @ApiProperty({ description: 'Created room ID' })
  roomId!: string;

  @ApiProperty({ description: 'Room name' })
  roomName!: string;
}

export class UploadPhotoResponseDto {
  @ApiProperty({ description: 'Uploaded photo ID' })
  photoId!: string;

  @ApiProperty({ description: 'Storage URL' })
  storageUrl!: string;
}

export class GeneratePdfResponseDto {
  @ApiProperty({ description: 'Generated PDF URL' })
  pdfUrl!: string;

  @ApiProperty({ description: 'Inspection ID' })
  inspectionId!: string;
}

export class Photo360ResponseDto {
  @ApiProperty({ description: 'Photo ID' })
  id!: string;

  @ApiProperty({ description: 'Storage URL' })
  storageUrl!: string;

  @ApiPropertyOptional({ description: 'Thumbnail URL' })
  thumbnailUrl!: string | null;

  @ApiProperty({ description: 'Capture date' })
  capturedAt!: Date;
}

export class RoomResponseDto {
  @ApiProperty({ description: 'Room ID' })
  id!: string;

  @ApiProperty({ description: 'Room name' })
  name!: string;

  @ApiProperty({ description: 'Display order' })
  orderIndex!: number;

  @ApiProperty({ type: [Photo360ResponseDto], description: 'Photos 360' })
  photos360!: Photo360ResponseDto[];

  @ApiProperty({ description: 'Creation date' })
  createdAt!: Date;
}

export class InspectionListItemDto {
  @ApiProperty({ description: 'Inspection ID' })
  id!: string;

  @ApiProperty({ description: 'Property ID' })
  propertyId!: string;

  @ApiProperty({ enum: InspectionType, description: 'Inspection type' })
  type!: InspectionType;

  @ApiProperty({ enum: InspectionStatus, description: 'Current status' })
  status!: InspectionStatus;

  @ApiPropertyOptional({ description: 'Scheduled date' })
  scheduledDate!: Date | null;

  @ApiPropertyOptional({ description: 'Agent ID' })
  agentId!: string | null;

  @ApiProperty({ description: 'Number of rooms' })
  roomCount!: number;

  @ApiProperty({ description: 'Creation date' })
  createdAt!: Date;

  @ApiProperty({ description: 'Last update date' })
  updatedAt!: Date;
}

export class InspectionDetailDto {
  @ApiProperty({ description: 'Inspection ID' })
  id!: string;

  @ApiProperty({ description: 'Property ID' })
  propertyId!: string;

  @ApiProperty({ enum: InspectionType, description: 'Inspection type' })
  type!: InspectionType;

  @ApiProperty({ enum: InspectionStatus, description: 'Current status' })
  status!: InspectionStatus;

  @ApiPropertyOptional({ description: 'Scheduled date' })
  scheduledDate!: Date | null;

  @ApiPropertyOptional({ description: 'Agent ID' })
  agentId!: string | null;

  @ApiPropertyOptional({ description: 'Tenant ID' })
  tenantId!: string | null;

  @ApiPropertyOptional({ description: 'PDF URL' })
  pdfUrl!: string | null;

  @ApiProperty({ type: [RoomResponseDto], description: 'Rooms' })
  rooms!: RoomResponseDto[];

  @ApiProperty({ description: 'Whether rooms can be added to this inspection' })
  canAddRoom!: boolean;

  @ApiProperty({ description: 'Creation date' })
  createdAt!: Date;

  @ApiProperty({ description: 'Last update date' })
  updatedAt!: Date;
}

// ---- Room workflow DTOs (M016) ----

export class AudioSegmentResponseDto {
  @ApiProperty({ description: 'Audio segment ID' })
  id!: string;

  @ApiProperty({ description: 'Raw transcription text from STT' })
  rawTranscription!: string;

  @ApiPropertyOptional({ description: 'Audio duration in seconds' })
  audioDurationSeconds!: number | null;

  @ApiProperty({ description: 'Order index (0-based) within the room' })
  orderIndex!: number;

  @ApiProperty({ description: 'Creation date' })
  createdAt!: Date;
}

export class ElementCandidateResponseDto {
  @ApiProperty({ description: 'Temporary candidate ID' })
  tempId!: string;

  @ApiProperty({ description: 'Room name' })
  roomName!: string;

  @ApiProperty({ description: 'Nature code (e.g. PLAFOND, ELECTRICITE)' })
  natureCode!: string;

  @ApiProperty({ description: 'Type code (e.g. PLAFOND_PEINT, PLAFONNIER)' })
  typeCode!: string;

  @ApiProperty({ description: 'Detected condition' })
  condition!: string;

  @ApiProperty({ description: 'AI-generated description' })
  description!: string;
}

export class ExistingElementResponseDto {
  @ApiProperty({ description: 'Element ID' })
  id!: string;

  @ApiProperty({ description: 'Nature code' })
  natureCode!: string;

  @ApiProperty({ description: 'Nature label' })
  natureLabel!: string;

  @ApiProperty({ description: 'Type code' })
  typeCode!: string;

  @ApiProperty({ description: 'Type label' })
  typeLabel!: string;

  @ApiProperty({ description: 'Element condition' })
  condition!: string;

  @ApiProperty({ description: 'Element description' })
  description!: string;
}

export class FurnitureCandidateResponseDto {
  @ApiProperty({ description: 'Temporary ID for client-side referencing' })
  tempId!: string;

  @ApiProperty({ description: 'Label of the furniture item as identified by AI' })
  furnitureItemLabel!: string;

  @ApiProperty({ description: 'Category code of the furniture item' })
  categoryCode!: string;

  @ApiProperty({ description: 'Observed quantity' })
  observedQuantity!: number;

  @ApiProperty({ description: 'Observed condition of the furniture item' })
  condition!: string;

  @ApiPropertyOptional({ description: 'Additional observations on the furniture item' })
  comment?: string;
}

export class FinalizeRoomResponseDto {
  @ApiProperty({ description: 'AI-generated consolidation text for the room' })
  consolidationText!: string;

  @ApiProperty({
    type: [ElementCandidateResponseDto],
    description: 'Element candidates proposed by the AI (not yet persisted)',
  })
  candidates!: ElementCandidateResponseDto[];

  @ApiProperty({
    type: [ExistingElementResponseDto],
    description: 'Existing manually-created elements for conflict detection',
  })
  existingElements!: ExistingElementResponseDto[];

  @ApiPropertyOptional({
    type: [FurnitureCandidateResponseDto],
    description: 'Furniture assessment candidates proposed by the AI (furnished properties only)',
  })
  furnitureCandidates?: FurnitureCandidateResponseDto[];
}

export class ApplyElementActionDto {
  @ApiProperty({ enum: ['create', 'update', 'delete'], description: 'Action to perform' })
  @IsString()
  @IsNotEmpty()
  action!: 'create' | 'update' | 'delete';

  @ApiPropertyOptional({ description: 'Existing element ID (required for update/delete)' })
  @IsOptional()
  @IsUUID()
  elementId?: string;

  @ApiPropertyOptional({ description: 'Nature code (required for create)' })
  @IsOptional()
  @IsString()
  natureCode?: string;

  @ApiPropertyOptional({ description: 'Type code' })
  @IsOptional()
  @IsString()
  typeCode?: string;

  @ApiPropertyOptional({ description: 'Element condition' })
  @IsOptional()
  @IsString()
  condition?: string;

  @ApiPropertyOptional({ description: 'Element description' })
  @IsOptional()
  @IsString()
  description?: string;
}

export class ApplyRoomElementsDto {
  @ApiProperty({ type: [ApplyElementActionDto], description: 'List of element actions to apply' })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ApplyElementActionDto)
  elements!: ApplyElementActionDto[];

  @ApiProperty({ description: 'Final consolidation text (may be edited by user)' })
  @IsString()
  @IsNotEmpty()
  consolidationText!: string;
}

export class ApplyRoomElementsResponseDto {
  @ApiProperty({ description: 'Number of elements created' })
  createdCount!: number;

  @ApiProperty({ description: 'Number of elements updated' })
  updatedCount!: number;

  @ApiProperty({ description: 'Number of elements deleted' })
  deletedCount!: number;
}

export class FreezeRoomResponseDto {
  @ApiProperty({ description: 'Final enriched consolidation text after freeze' })
  enrichedConsolidationText!: string;
}

export class RoomDetailElementDto {
  @ApiProperty({ description: 'Element ID' })
  id!: string;

  @ApiProperty({ description: 'Nature code' })
  natureCode!: string;

  @ApiProperty({ description: 'Nature label' })
  natureLabel!: string;

  @ApiProperty({ description: 'Type code' })
  typeCode!: string;

  @ApiProperty({ description: 'Type label' })
  typeLabel!: string;

  @ApiProperty({ enum: ElementCondition, description: 'Element condition' })
  condition!: ElementCondition;

  @ApiProperty({ description: 'Element description' })
  description!: string;

  @ApiProperty({ description: 'Creation date' })
  createdAt!: Date;

  @ApiProperty({ description: 'Last update date' })
  updatedAt!: Date;
}

export class RoomDetailResponseDto {
  @ApiProperty({ description: 'Room ID' })
  id!: string;

  @ApiProperty({ description: 'Room name' })
  name!: string;

  @ApiProperty({ description: 'Room workflow status (OPEN, AI_PROCESSING, REVIEWED, FROZEN)' })
  status!: string;

  @ApiProperty({ description: 'Display order' })
  orderIndex!: number;

  @ApiPropertyOptional({ description: 'AI-generated consolidation text (available after finalization)' })
  consolidationText!: string | null;

  @ApiPropertyOptional({ description: 'Enriched consolidation text (available after freeze)' })
  enrichedConsolidationText!: string | null;

  @ApiProperty({ type: [Photo360ResponseDto], description: '360 photos for this room' })
  photos360!: Photo360ResponseDto[];

  @ApiProperty({ type: [AudioSegmentResponseDto], description: 'Recorded audio segments' })
  audioSegments!: AudioSegmentResponseDto[];

  @ApiProperty({
    type: [RoomDetailElementDto],
    description: 'Elements identified in this room during this inspection',
  })
  elements!: RoomDetailElementDto[];
}

// ---- Furniture assessment DTOs ----

export class UpsertFurnitureAssessmentDto {
  @ApiProperty({ description: 'Observed quantity (must be >= 0)', minimum: 0 })
  @IsNumber()
  @Min(0)
  observedQuantity!: number;

  @ApiProperty({
    enum: ['BON', 'USAGE', 'DEGRADE', 'HORS_SERVICE', 'ABSENT', 'NON_VERIFIE'],
    description: 'Observed condition of the furniture item',
  })
  @IsString()
  @IsIn(['BON', 'USAGE', 'DEGRADE', 'HORS_SERVICE', 'ABSENT', 'NON_VERIFIE'])
  condition!: string;

  @ApiPropertyOptional({ description: 'Observations about the furniture item' })
  @IsOptional()
  @IsString()
  comment?: string;
}

// ---- Inspection report DTOs ----

export class InspectionReportElementDto {
  @ApiProperty({ description: 'Element ID' })
  id!: string;

  @ApiProperty({ description: 'Type code' })
  typeCode!: string;

  @ApiProperty({ description: 'Type label' })
  typeLabel!: string;

  @ApiProperty({ enum: ElementCondition, description: 'Element condition' })
  condition!: ElementCondition;

  @ApiProperty({ description: 'Element description' })
  description!: string;
}

export class InspectionReportElementsByNatureDto {
  @ApiProperty({ description: 'Nature code' })
  natureCode!: string;

  @ApiProperty({ description: 'Nature label' })
  natureLabel!: string;

  @ApiProperty({ type: [InspectionReportElementDto], description: 'Elements for this nature' })
  elements!: InspectionReportElementDto[];
}

export class InspectionReportPhoto360Dto {
  @ApiProperty({ description: 'Photo ID' })
  id!: string;

  @ApiProperty({ description: 'Storage URL' })
  storageUrl!: string;

  @ApiPropertyOptional({ description: 'Thumbnail URL' })
  thumbnailUrl!: string | null;
}

export class InspectionReportRoomDto {
  @ApiProperty({ description: 'Room ID' })
  id!: string;

  @ApiProperty({ description: 'Room name' })
  name!: string;

  @ApiProperty({ description: 'Display order' })
  orderIndex!: number;

  @ApiPropertyOptional({ description: 'Final enriched consolidation text (or consolidation text as fallback)' })
  enrichedConsolidationText!: string | null;

  @ApiProperty({ type: [InspectionReportPhoto360Dto], description: '360 photos for this room' })
  photos360!: InspectionReportPhoto360Dto[];

  @ApiProperty({
    type: [InspectionReportElementsByNatureDto],
    description: 'Elements grouped by nature for this room',
  })
  elementsByNature!: InspectionReportElementsByNatureDto[];
}

export class InspectionReportResponseDto {
  @ApiProperty({ description: 'Inspection ID' })
  inspectionId!: string;

  @ApiProperty({ description: 'Formatted property address' })
  propertyAddress!: string;

  @ApiProperty({ enum: ['ENTRY', 'EXIT'], description: 'Inspection type' })
  inspectionType!: string;

  @ApiPropertyOptional({ description: 'Scheduled inspection date' })
  inspectionDate!: Date | null;

  @ApiPropertyOptional({ description: 'AI-generated global summary of the entire inspection' })
  globalSummary!: string | null;

  @ApiProperty({ type: [InspectionReportRoomDto], description: 'Rooms sorted by order index' })
  rooms!: InspectionReportRoomDto[];
}
