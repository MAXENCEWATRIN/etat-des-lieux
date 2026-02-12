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
} from '../dtos/property.dto';
import {
  IPropertyRepository,
  PROPERTY_REPOSITORY,
  Property,
} from '../../domain/repositories';
import { PropertyId } from '../../domain/identifiers';
import { PropertyAddress } from '../../domain/value-objects';

@Controller('properties')
@ApiTags('properties')
export class PropertiesController {
  constructor(
    @Inject(PROPERTY_REPOSITORY)
    private readonly propertyRepository: IPropertyRepository,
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
      updatedAt: new Date(),
    };

    await this.propertyRepository.save(updated);
    return this.toResponseDto(updated);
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
      createdAt: property.createdAt,
      updatedAt: property.updatedAt,
    };
  }
}
