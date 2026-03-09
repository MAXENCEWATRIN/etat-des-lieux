import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsUUID,
  IsArray,
  IsBoolean,
  IsIn,
  ValidateIf,
  ValidateNested,
  Min,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import type { EnergyInfo, KeySet } from '../../domain/repositories';

export class EnergyInfoDto {
  @ApiPropertyOptional() @IsOptional() @IsString() heatingType?: string | null;
  @ApiPropertyOptional() @IsOptional() @IsString() heatingEnergy?: string | null;
  @ApiPropertyOptional() @IsOptional() @IsIn(['city', 'individual', 'collective']) distributionType?: string | null;
  @ApiPropertyOptional() @IsOptional() @IsString() lastMaintenanceDate?: string | null;
  @ApiPropertyOptional() @IsOptional() @IsIn(['city', 'individual', 'collective']) hotWaterType?: string | null;
  @ApiPropertyOptional() @IsOptional() @IsString() waterMeterLocation?: string | null;
  @ApiPropertyOptional() @IsOptional() @IsString() waterMeterValue?: string | null;
  @ApiPropertyOptional() @IsOptional() @IsString() electricMeterLocation?: string | null;
  @ApiPropertyOptional() @IsOptional() @IsString() electricMeterValue?: string | null;
  @ApiPropertyOptional() @IsOptional() @IsString() gasMeterLocation?: string | null;
  @ApiPropertyOptional() @IsOptional() @IsString() gasMeterValue?: string | null;
}

export class KeySetDto {
  @ApiProperty() @IsString() @IsNotEmpty() type!: string;
  @ApiProperty() @IsNumber() @Min(0) quantity!: number;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string | null;
}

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

  @ApiPropertyOptional({ description: 'Floor' })
  @IsOptional() @IsString() @MaxLength(20)
  floor?: string;

  @ApiPropertyOptional({ description: 'Apartment number' })
  @IsOptional() @IsString() @MaxLength(20)
  apartmentNumber?: string;

  @ApiPropertyOptional({ description: 'Digicode' })
  @IsOptional() @IsString() @MaxLength(50)
  digicode?: string;

  @ApiPropertyOptional({ description: 'Building number' })
  @IsOptional() @IsString() @MaxLength(20)
  buildingNumber?: string;

  @ApiPropertyOptional({ description: 'Owner name' })
  @IsOptional() @IsString() @MaxLength(100)
  ownerName?: string;

  @ApiPropertyOptional({ description: 'Energy information' })
  @IsOptional() @ValidateNested() @Type(() => EnergyInfoDto)
  energyInfo?: EnergyInfoDto;

  @ApiPropertyOptional({ description: 'Keys and badges', type: [KeySetDto] })
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => KeySetDto)
  keySets?: KeySetDto[];

  @ApiPropertyOptional({ description: 'Whether the property is furnished' })
  @IsOptional() @IsBoolean()
  isFurnished?: boolean;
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

  @ApiPropertyOptional({ description: 'Floor' })
  @IsOptional() @IsString() @MaxLength(20)
  floor?: string;

  @ApiPropertyOptional({ description: 'Apartment number' })
  @IsOptional() @IsString() @MaxLength(20)
  apartmentNumber?: string;

  @ApiPropertyOptional({ description: 'Digicode' })
  @IsOptional() @IsString() @MaxLength(50)
  digicode?: string;

  @ApiPropertyOptional({ description: 'Building number' })
  @IsOptional() @IsString() @MaxLength(20)
  buildingNumber?: string;

  @ApiPropertyOptional({ description: 'Owner name' })
  @IsOptional() @IsString() @MaxLength(100)
  ownerName?: string;

  @ApiPropertyOptional({ description: 'Energy information' })
  @IsOptional() @ValidateNested() @Type(() => EnergyInfoDto)
  energyInfo?: EnergyInfoDto;

  @ApiPropertyOptional({ description: 'Keys and badges', type: [KeySetDto] })
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => KeySetDto)
  keySets?: KeySetDto[];

  @ApiPropertyOptional({ description: 'Whether the property is furnished' })
  @IsOptional() @IsBoolean()
  isFurnished?: boolean;
}

export class FurnitureItemDto {
  @ApiProperty({ description: 'Room type key (e.g. SALON, CUISINE)' })
  @IsString()
  @IsNotEmpty()
  roomType!: string;

  @ApiProperty({ description: 'Room index (0-based, for properties with multiple rooms of same type)', minimum: 0 })
  @IsNumber()
  @Min(0)
  roomIndex!: number;

  @ApiPropertyOptional({ description: 'Catalog item ID (UUID). Required if no customLabel.' })
  @ValidateIf((o) => !o.customLabel)
  @IsUUID()
  catalogItemId?: string;

  @ApiPropertyOptional({ description: 'Custom label for non-catalog items. Required if no catalogItemId.' })
  @ValidateIf((o) => !o.catalogItemId)
  @IsString()
  @IsNotEmpty()
  customLabel?: string;

  @ApiProperty({ description: 'Expected quantity (must be >= 1)', minimum: 1 })
  @IsNumber()
  @Min(1)
  expectedQuantity!: number;
}

export class SavePropertyFurnitureDto {
  @ApiProperty({ type: [FurnitureItemDto], description: 'List of furniture items for this property' })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FurnitureItemDto)
  items!: FurnitureItemDto[];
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

  @ApiPropertyOptional({ description: 'Floor' })
  floor!: string | null;

  @ApiPropertyOptional({ description: 'Apartment number' })
  apartmentNumber!: string | null;

  @ApiPropertyOptional({ description: 'Digicode' })
  digicode!: string | null;

  @ApiPropertyOptional({ description: 'Building number' })
  buildingNumber!: string | null;

  @ApiPropertyOptional({ description: 'Owner name' })
  ownerName!: string | null;

  @ApiPropertyOptional({ description: 'Energy information' })
  energyInfo!: EnergyInfo | null;

  @ApiPropertyOptional({ description: 'Keys and badges' })
  keySets!: KeySet[];

  @ApiProperty({ description: 'Whether the property is furnished' })
  isFurnished!: boolean;

  @ApiProperty({ description: 'Last update date' })
  updatedAt!: Date;
}
