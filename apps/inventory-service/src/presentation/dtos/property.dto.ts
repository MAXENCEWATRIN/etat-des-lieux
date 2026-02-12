import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsUUID,
  IsArray,
  ValidateNested,
  Min,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class RoomConfigDto {
  @ApiProperty({ description: 'Room type key' })
  @IsString()
  @IsNotEmpty()
  type!: string;

  @ApiProperty({ description: 'Number of rooms of this type', minimum: 1 })
  @IsNumber()
  @Min(1)
  count!: number;
}

export class CreatePropertyDto {
  @ApiProperty({ description: 'Street address' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  street!: string;

  @ApiProperty({ description: 'City' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  city!: string;

  @ApiProperty({ description: 'Postal code' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  postalCode!: string;

  @ApiProperty({ description: 'Country' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  country!: string;

  @ApiProperty({ description: 'Property type (apartment, house, etc.)' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  propertyType!: string;

  @ApiPropertyOptional({ description: 'Surface area in square meters' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  surfaceM2?: number;

  @ApiPropertyOptional({ description: 'Owner ID' })
  @IsOptional()
  @IsUUID()
  ownerId?: string;

  @ApiPropertyOptional({ description: 'Room configurations', type: [RoomConfigDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RoomConfigDto)
  roomConfigs?: RoomConfigDto[];
}

export class UpdatePropertyDto {
  @ApiPropertyOptional({ description: 'Street address' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  street?: string;

  @ApiPropertyOptional({ description: 'City' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  city?: string;

  @ApiPropertyOptional({ description: 'Postal code' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  postalCode?: string;

  @ApiPropertyOptional({ description: 'Country' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  country?: string;

  @ApiPropertyOptional({ description: 'Property type' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  propertyType?: string;

  @ApiPropertyOptional({ description: 'Surface area in square meters' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  surfaceM2?: number;

  @ApiPropertyOptional({ description: 'Owner ID' })
  @IsOptional()
  @IsUUID()
  ownerId?: string;

  @ApiPropertyOptional({ description: 'Room configurations', type: [RoomConfigDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RoomConfigDto)
  roomConfigs?: RoomConfigDto[];
}

export class PropertyResponseDto {
  @ApiProperty({ description: 'Property ID' })
  id!: string;

  @ApiProperty({ description: 'Full address' })
  address!: {
    street: string;
    city: string;
    postalCode: string;
    country: string;
  };

  @ApiProperty({ description: 'Property type' })
  propertyType!: string;

  @ApiPropertyOptional({ description: 'Surface area in square meters' })
  surfaceM2!: number | null;

  @ApiPropertyOptional({ description: 'Owner ID' })
  ownerId!: string | null;

  @ApiProperty({ description: 'Creation date' })
  createdAt!: Date;

  @ApiProperty({ description: 'Room configurations', type: [RoomConfigDto] })
  roomConfigs!: RoomConfigDto[];

  @ApiProperty({ description: 'Last update date' })
  updatedAt!: Date;
}
