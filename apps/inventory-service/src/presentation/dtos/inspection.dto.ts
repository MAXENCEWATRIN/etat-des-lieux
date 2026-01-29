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
