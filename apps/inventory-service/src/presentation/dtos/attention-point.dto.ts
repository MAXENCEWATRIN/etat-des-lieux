import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsOptional,
  IsUUID,
  IsArray,
  MaxLength,
} from 'class-validator';
import { PointStatus, PointCategory } from '@inventory-poc/shared-kernel';

export class CreateAttentionPointDto {
  @ApiProperty({ description: 'Property ID' })
  @IsUUID()
  @IsNotEmpty()
  propertyId!: string;

  @ApiProperty({ description: 'Room name where the point was identified' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  roomName!: string;

  @ApiProperty({ enum: PointCategory, description: 'Category of the attention point' })
  @IsEnum(PointCategory)
  category!: PointCategory;

  @ApiProperty({ description: 'Description of the attention point' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  description!: string;
}

export class ReviewAttentionPointDto {
  @ApiProperty({ description: 'Inspection ID for context' })
  @IsUUID()
  @IsNotEmpty()
  inspectionId!: string;

  @ApiProperty({ enum: PointStatus, description: 'New status after review' })
  @IsEnum(PointStatus)
  newStatus!: PointStatus;

  @ApiPropertyOptional({ description: 'Text input (for mock mode)' })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  textInput?: string;

  @ApiPropertyOptional({
    type: [String],
    description: 'Photo 360 IDs associated with this review',
  })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  photos360Ids?: string[];
}

export class ReviewResponseDto {
  @ApiProperty({ description: 'Review ID' })
  reviewId!: string;

  @ApiProperty({ description: 'Transcription text' })
  transcription!: string;

  @ApiProperty({ enum: PointStatus, description: 'Status before review' })
  statusBefore!: PointStatus;

  @ApiProperty({ enum: PointStatus, description: 'Status after review' })
  statusAfter!: PointStatus;
}

export class PhotoResponseDto {
  @ApiProperty({ description: 'Photo ID' })
  id!: string;

  @ApiProperty({ description: 'Photo storage URL' })
  storageUrl!: string;

  @ApiPropertyOptional({ description: 'Thumbnail URL' })
  thumbnailUrl?: string | null;
}

export class PointReviewResponseDto {
  @ApiProperty({ description: 'Review ID' })
  id!: string;

  @ApiProperty({ description: 'Transcription' })
  transcription!: string;

  @ApiProperty({ enum: PointStatus, description: 'Status before' })
  statusBefore!: PointStatus;

  @ApiProperty({ enum: PointStatus, description: 'Status after' })
  statusAfter!: PointStatus;

  @ApiProperty({ type: [String], description: 'Associated photo IDs' })
  photos360Ids!: string[];

  @ApiProperty({ type: [PhotoResponseDto], description: 'Associated photos with URLs' })
  photos!: PhotoResponseDto[];

  @ApiProperty({ description: 'Review date' })
  createdAt!: Date;
}

export class AttentionPointResponseDto {
  @ApiProperty({ description: 'Attention point ID' })
  id!: string;

  @ApiProperty({ description: 'Property ID' })
  propertyId!: string;

  @ApiProperty({ description: 'Room name' })
  roomName!: string;

  @ApiProperty({ enum: PointCategory, description: 'Category' })
  category!: PointCategory;

  @ApiProperty({ enum: PointStatus, description: 'Current status' })
  currentStatus!: PointStatus;

  @ApiProperty({ description: 'Current description' })
  currentDescription!: string;

  @ApiProperty({ description: 'Whether the point is closed' })
  isClosed!: boolean;

  @ApiProperty({ description: 'Creation date' })
  createdAt!: Date;

  @ApiProperty({ description: 'Last update date' })
  updatedAt!: Date;
}

export class AttentionPointDetailDto extends AttentionPointResponseDto {
  @ApiProperty({ type: [PointReviewResponseDto], description: 'Review history' })
  reviews!: PointReviewResponseDto[];

  @ApiProperty({ description: 'Total number of reviews' })
  totalReviews!: number;
}
