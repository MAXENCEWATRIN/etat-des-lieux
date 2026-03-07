import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsOptional,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { ElementCondition } from '../../domain/value-objects';

export class CreateElementDto {
  @ApiProperty({ description: 'Inspection ID' })
  @IsUUID()
  @IsNotEmpty()
  inspectionId!: string;

  @ApiProperty({ description: 'Room ID' })
  @IsUUID()
  @IsNotEmpty()
  roomId!: string;

  @ApiProperty({ description: 'Element nature ID (FK to element_natures)' })
  @IsUUID()
  @IsNotEmpty()
  natureId!: string;

  @ApiProperty({ description: 'Element type ID (FK to element_types)' })
  @IsUUID()
  @IsNotEmpty()
  typeId!: string;

  @ApiProperty({ enum: ElementCondition, description: 'Observed condition of the element' })
  @IsEnum(ElementCondition)
  condition!: ElementCondition;

  @ApiProperty({ description: 'Description / observations about the element state' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  description!: string;
}

export class UpdateElementDto {
  @ApiPropertyOptional({ enum: ElementCondition, description: 'Updated condition' })
  @IsOptional()
  @IsEnum(ElementCondition)
  condition?: ElementCondition;

  @ApiPropertyOptional({ description: 'Updated description' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  description?: string;
}

export class ElementTypeResponseDto {
  @ApiProperty({ description: 'Type ID' })
  id!: string;

  @ApiProperty({ description: 'Type code (e.g. PORTE_ENTREE)' })
  code!: string;

  @ApiProperty({ description: 'Type label' })
  label!: string;
}

export class ElementNatureResponseDto {
  @ApiProperty({ description: 'Nature ID' })
  id!: string;

  @ApiProperty({ description: 'Nature code (e.g. PORTE, MUR, ELECTRICITE)' })
  code!: string;

  @ApiProperty({ description: 'Nature label' })
  label!: string;

  @ApiProperty({ type: [ElementTypeResponseDto], description: 'Types belonging to this nature' })
  types!: ElementTypeResponseDto[];
}

export class ElementPhotoResponseDto {
  @ApiProperty({ description: 'Photo ID' })
  id!: string;

  @ApiProperty({ description: 'Storage URL' })
  storageUrl!: string;

  @ApiProperty({ description: 'Thumbnail URL', nullable: true })
  thumbnailUrl!: string | null;
}

export class ElementResponseDto {
  @ApiProperty({ description: 'Element ID' })
  id!: string;

  @ApiProperty({ description: 'Inspection ID' })
  inspectionId!: string;

  @ApiProperty({ description: 'Room ID' })
  roomId!: string;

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

  @ApiProperty({ type: [ElementPhotoResponseDto], description: 'Element photos (max 3)' })
  photos!: ElementPhotoResponseDto[];

  @ApiProperty({ description: 'Creation date' })
  createdAt!: Date;

  @ApiProperty({ description: 'Last update date' })
  updatedAt!: Date;
}

export class ElementsByNatureGroupDto {
  @ApiProperty({ description: 'Nature code' })
  natureCode!: string;

  @ApiProperty({ description: 'Nature label' })
  natureLabel!: string;

  @ApiProperty({ type: [ElementResponseDto], description: 'Elements belonging to this nature' })
  elements!: ElementResponseDto[];
}
