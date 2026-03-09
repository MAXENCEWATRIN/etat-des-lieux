import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Inject,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiParam,
} from '@nestjs/swagger';
import {
  CreatePropertyDto,
  UpdatePropertyDto,
  PropertyResponseDto,
  EnergyInfoDto,
  SavePropertyFurnitureDto,
} from '../dtos/property.dto';
import {
  IPropertyRepository,
  PROPERTY_REPOSITORY,
  Property,
} from '../../domain/repositories';
import type { EnergyInfo } from '../../domain/repositories';
import { PropertyId } from '../../domain/identifiers';
import { PropertyAddress } from '../../domain/value-objects';
import { GetFurnitureCatalogQuery } from '../../application/queries/get-furniture-catalog';
import { GetPropertyFurnitureQuery } from '../../application/queries/get-property-furniture';
import { SavePropertyFurnitureCommand } from '../../application/commands/save-property-furniture';

@Controller('properties')
@ApiTags('properties')
export class PropertiesController {
  constructor(
    @Inject(PROPERTY_REPOSITORY)
    private readonly propertyRepository: IPropertyRepository,
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get all properties' })
  @ApiOkResponse({ type: [PropertyResponseDto] })
  async findAll(): Promise<PropertyResponseDto[]> {
    const properties = await this.propertyRepository.findAll();
    return properties.map((p) => this.toResponseDto(p));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a property by ID' })
  @ApiParam({ name: 'id', description: 'Property ID' })
  @ApiOkResponse({ type: PropertyResponseDto })
  @ApiNotFoundResponse({ description: 'Property not found' })
  async findById(@Param('id') id: string): Promise<PropertyResponseDto> {
    const propertyId = PropertyId.fromString(id);
    const property = await this.propertyRepository.findById(propertyId);

    if (!property) {
      throw new NotFoundException(`Property ${id} not found`);
    }

    return this.toResponseDto(property);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new property' })
  @ApiCreatedResponse({ type: PropertyResponseDto })
  async create(@Body() dto: CreatePropertyDto): Promise<PropertyResponseDto> {
    const propertyId = PropertyId.create();
    const address = PropertyAddress.create(
      dto.street,
      dto.city,
      dto.postalCode,
      dto.country,
    );

    const now = new Date();
    const property: Property = {
      id: propertyId,
      address,
      propertyType: dto.propertyType,
      surfaceM2: dto.surfaceM2 ?? null,
      ownerId: dto.ownerId ?? null,
      roomConfigs: dto.roomConfigs ?? [],
      floor: dto.floor ?? null,
      apartmentNumber: dto.apartmentNumber ?? null,
      digicode: dto.digicode ?? null,
      buildingNumber: dto.buildingNumber ?? null,
      ownerName: dto.ownerName ?? null,
      energyInfo: dto.energyInfo ? this.toEnergyInfo(dto.energyInfo) : null,
      keySets: dto.keySets ?? [],
      isFurnished: dto.isFurnished ?? false,
      createdAt: now,
      updatedAt: now,
    };

    await this.propertyRepository.save(property);
    return this.toResponseDto(property);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a property' })
  @ApiParam({ name: 'id', description: 'Property ID' })
  @ApiOkResponse({ type: PropertyResponseDto })
  @ApiNotFoundResponse({ description: 'Property not found' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdatePropertyDto,
  ): Promise<PropertyResponseDto> {
    const propertyId = PropertyId.fromString(id);
    const existing = await this.propertyRepository.findById(propertyId);

    if (!existing) {
      throw new NotFoundException(`Property ${id} not found`);
    }

    const address = PropertyAddress.create(
      dto.street ?? existing.address.street,
      dto.city ?? existing.address.city,
      dto.postalCode ?? existing.address.postalCode,
      dto.country ?? existing.address.country,
    );

    const updated: Property = {
      ...existing,
      address,
      propertyType: dto.propertyType ?? existing.propertyType,
      surfaceM2: dto.surfaceM2 !== undefined ? dto.surfaceM2 : existing.surfaceM2,
      ownerId: dto.ownerId !== undefined ? dto.ownerId : existing.ownerId,
      roomConfigs: dto.roomConfigs !== undefined ? dto.roomConfigs : existing.roomConfigs,
      floor: dto.floor !== undefined ? (dto.floor || null) : existing.floor,
      apartmentNumber: dto.apartmentNumber !== undefined ? (dto.apartmentNumber || null) : existing.apartmentNumber,
      digicode: dto.digicode !== undefined ? (dto.digicode || null) : existing.digicode,
      buildingNumber: dto.buildingNumber !== undefined ? (dto.buildingNumber || null) : existing.buildingNumber,
      ownerName: dto.ownerName !== undefined ? (dto.ownerName || null) : existing.ownerName,
      energyInfo: dto.energyInfo !== undefined ? (dto.energyInfo ? this.toEnergyInfo(dto.energyInfo) : null) : existing.energyInfo,
      keySets: dto.keySets !== undefined ? dto.keySets : existing.keySets,
      isFurnished: dto.isFurnished !== undefined ? dto.isFurnished : existing.isFurnished,
      updatedAt: new Date(),
    };

    await this.propertyRepository.save(updated);
    return this.toResponseDto(updated);
  }

  @Get(':id/furniture/catalog')
  @ApiOperation({ summary: 'Get furniture catalog (categories and items)' })
  @ApiParam({ name: 'id', description: 'Property ID (not used in query, kept for REST consistency)' })
  @ApiOkResponse({ description: 'Furniture catalog with categories and items' })
  async getFurnitureCatalog() {
    return this.queryBus.execute(new GetFurnitureCatalogQuery());
  }

  @Get(':id/furniture')
  @ApiOperation({ summary: 'Get furniture items for a property' })
  @ApiParam({ name: 'id', description: 'Property ID' })
  @ApiOkResponse({ description: 'List of furniture items assigned to this property' })
  @ApiNotFoundResponse({ description: 'Property not found' })
  async getPropertyFurniture(@Param('id') id: string) {
    return this.queryBus.execute(new GetPropertyFurnitureQuery(id));
  }

  @Put(':id/furniture')
  @ApiOperation({ summary: 'Save (replace) furniture items for a property' })
  @ApiParam({ name: 'id', description: 'Property ID' })
  @ApiOkResponse({ description: 'Furniture items saved' })
  @ApiNotFoundResponse({ description: 'Property not found' })
  async savePropertyFurniture(
    @Param('id') id: string,
    @Body() body: SavePropertyFurnitureDto,
  ): Promise<{ success: boolean }> {
    await this.commandBus.execute(new SavePropertyFurnitureCommand(id, body.items));
    return { success: true };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a property' })
  @ApiParam({ name: 'id', description: 'Property ID' })
  @ApiNoContentResponse({ description: 'Property deleted' })
  @ApiNotFoundResponse({ description: 'Property not found' })
  async delete(@Param('id') id: string): Promise<void> {
    const propertyId = PropertyId.fromString(id);
    const deleted = await this.propertyRepository.delete(propertyId);

    if (!deleted) {
      throw new NotFoundException(`Property ${id} not found`);
    }
  }

  private toEnergyInfo(dto: EnergyInfoDto): EnergyInfo {
    return {
      heatingType: dto.heatingType ?? null,
      heatingEnergy: dto.heatingEnergy ?? null,
      distributionType: dto.distributionType ?? null,
      lastMaintenanceDate: dto.lastMaintenanceDate ?? null,
      hotWaterType: dto.hotWaterType ?? null,
      waterMeterLocation: dto.waterMeterLocation ?? null,
      waterMeterValue: dto.waterMeterValue ?? null,
      electricMeterLocation: dto.electricMeterLocation ?? null,
      electricMeterValue: dto.electricMeterValue ?? null,
      gasMeterLocation: dto.gasMeterLocation ?? null,
      gasMeterValue: dto.gasMeterValue ?? null,
    };
  }

  private toResponseDto(property: Property): PropertyResponseDto {
    return {
      id: property.id.value,
      address: {
        street: property.address.street,
        city: property.address.city,
        postalCode: property.address.postalCode,
        country: property.address.country,
      },
      propertyType: property.propertyType,
      surfaceM2: property.surfaceM2,
      ownerId: property.ownerId,
      roomConfigs: property.roomConfigs,
      floor: property.floor,
      apartmentNumber: property.apartmentNumber,
      digicode: property.digicode,
      buildingNumber: property.buildingNumber,
      ownerName: property.ownerName,
      energyInfo: property.energyInfo,
      keySets: property.keySets,
      isFurnished: property.isFurnished,
      createdAt: property.createdAt,
      updatedAt: property.updatedAt,
    };
  }
}
