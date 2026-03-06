import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsOptional,
  IsUUID,
  IsDateString,
  IsNumber,
  IsBoolean,
  Min,
  MaxLength,
} from 'class-validator';
import { InspectionType, InspectionStatus } from '@inventory-poc/shared-kernel';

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

export class GeneratePdfDto {
  @ApiPropertyOptional({ description: 'Include photos in PDF (default: true)' })
  @IsOptional()
  @IsBoolean()
  includePhotos?: boolean;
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

export class FinalizeRoomAttentionPointResponseDto {
  @ApiProperty({ description: 'Attention point ID' })
  attentionPointId!: string;

  @ApiProperty({ description: 'Room name' })
  roomName!: string;

  @ApiProperty({ description: 'Category' })
  category!: string;

  @ApiProperty({ description: 'Description' })
  description!: string;
}

export class FinalizeRoomResponseDto {
  @ApiProperty({ description: 'AI-generated consolidation text for the room' })
  consolidationText!: string;

  @ApiProperty({
    type: [FinalizeRoomAttentionPointResponseDto],
    description: 'Attention points created by the AI agent during finalization',
  })
  attentionPoints!: FinalizeRoomAttentionPointResponseDto[];
}

export class FreezeRoomResponseDto {
  @ApiProperty({ description: 'Final enriched consolidation text after freeze' })
  enrichedConsolidationText!: string;
}

export class RoomDetailAttentionPointDto {
  @ApiProperty({ description: 'Attention point ID' })
  id!: string;

  @ApiProperty({ description: 'Category' })
  category!: string;

  @ApiProperty({ description: 'Current description' })
  currentDescription!: string;

  @ApiProperty({ description: 'Current status' })
  currentStatus!: string;

  @ApiProperty({ description: 'Whether the point is closed' })
  isClosed!: boolean;

  @ApiProperty({ description: 'Creation date' })
  createdAt!: Date;

  @ApiProperty({ description: 'Last update date' })
  updatedAt!: Date;
}

export class HistoricalInspectionPointsResponseDto {
  @ApiProperty({ description: 'Historical inspection ID' })
  inspectionId!: string;

  @ApiPropertyOptional({ description: 'Inspection scheduled date' })
  inspectionDate!: Date | null;

  @ApiProperty({ description: 'Inspection type (ENTRY or EXIT)' })
  inspectionType!: string;

  @ApiProperty({
    type: [RoomDetailAttentionPointDto],
    description: 'Attention points from that inspection',
  })
  points!: RoomDetailAttentionPointDto[];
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
    type: [RoomDetailAttentionPointDto],
    description: 'Attention points created during this inspection for this room',
  })
  currentAttentionPoints!: RoomDetailAttentionPointDto[];

  @ApiProperty({
    type: [HistoricalInspectionPointsResponseDto],
    description: 'Attention points from previous inspections, grouped by inspection',
  })
  historicalAttentionPoints!: HistoricalInspectionPointsResponseDto[];
}

// ---- Inspection report DTOs (M017) ----

export class InspectionReportAttentionPointDto {
  @ApiProperty({ description: 'Attention point ID' })
  id!: string;

  @ApiProperty({ description: 'Category (e.g. CLEANLINESS, DAMAGE)' })
  category!: string;

  @ApiProperty({ description: 'Current description' })
  description!: string;

  @ApiProperty({ description: 'Current status' })
  status!: string;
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

  @ApiProperty({ type: [InspectionReportAttentionPointDto], description: 'Attention points for this room' })
  attentionPoints!: InspectionReportAttentionPointDto[];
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
