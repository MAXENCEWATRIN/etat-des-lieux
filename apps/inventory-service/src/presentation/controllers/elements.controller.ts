import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  HttpCode,
  HttpStatus,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiParam,
  ApiConsumes,
} from '@nestjs/swagger';
import {
  CreateElementDto,
  UpdateElementDto,
  ElementResponseDto,
  ElementNatureResponseDto,
  ElementsByNatureGroupDto,
} from '../dtos/element.dto';
import {
  CreateElementCommand,
  UpdateElementCommand,
  DeleteElementCommand,
  UploadElementPhotoCommand,
} from '../../application/commands';
import {
  GetElementsByRoomQuery,
  GetElementReferencesQuery,
} from '../../application/queries';
import { ElementDto } from '../../application/queries/get-elements-by-room';
import { ElementNatureRefDto } from '../../application/queries/get-element-references';

@Controller('elements')
@ApiTags('elements')
export class ElementsController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get('references/natures')
  @ApiOperation({ summary: 'Get all element natures with their types (reference data)' })
  @ApiOkResponse({ type: [ElementNatureResponseDto] })
  async getReferences(): Promise<ElementNatureResponseDto[]> {
    const query = new GetElementReferencesQuery();
    const result: ElementNatureRefDto[] = await this.queryBus.execute(query);
    return result.map((nature) => ({
      id: nature.id,
      code: nature.code,
      label: nature.label,
      types: nature.types.map((t) => ({
        id: t.id,
        code: t.code,
        label: t.label,
      })),
    }));
  }

  @Get('inspection/:inspectionId/room/:roomId')
  @ApiOperation({ summary: 'Get all elements for a specific room in an inspection' })
  @ApiParam({ name: 'inspectionId', description: 'Inspection ID' })
  @ApiParam({ name: 'roomId', description: 'Room ID' })
  @ApiOkResponse({ type: [ElementResponseDto] })
  @ApiNotFoundResponse({ description: 'Inspection or room not found' })
  async getElementsByRoom(
    @Param('inspectionId') inspectionId: string,
    @Param('roomId') roomId: string,
  ): Promise<ElementResponseDto[]> {
    const query = new GetElementsByRoomQuery(inspectionId, roomId);
    const result: ElementDto[] = await this.queryBus.execute(query);
    return result.map(this.toElementResponseDto);
  }

  @Get('inspection/:inspectionId/room/:roomId/by-nature')
  @ApiOperation({ summary: 'Get elements for a room grouped by nature' })
  @ApiParam({ name: 'inspectionId', description: 'Inspection ID' })
  @ApiParam({ name: 'roomId', description: 'Room ID' })
  @ApiOkResponse({ type: [ElementsByNatureGroupDto] })
  @ApiNotFoundResponse({ description: 'Inspection or room not found' })
  async getElementsByRoomGroupedByNature(
    @Param('inspectionId') inspectionId: string,
    @Param('roomId') roomId: string,
  ): Promise<ElementsByNatureGroupDto[]> {
    const query = new GetElementsByRoomQuery(inspectionId, roomId);
    const result: ElementDto[] = await this.queryBus.execute(query);

    const grouped = new Map<string, ElementsByNatureGroupDto>();
    for (const element of result) {
      if (!grouped.has(element.natureId)) {
        grouped.set(element.natureId, {
          natureCode: element.natureCode,
          natureLabel: element.natureLabel,
          elements: [],
        });
      }
      grouped.get(element.natureId)!.elements.push(this.toElementResponseDto(element));
    }

    return Array.from(grouped.values());
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new element in a room' })
  @ApiCreatedResponse({ type: ElementResponseDto })
  @ApiNotFoundResponse({ description: 'Inspection or room not found' })
  async create(@Body() dto: CreateElementDto): Promise<{ id: string }> {
    const command = new CreateElementCommand(
      dto.inspectionId,
      dto.roomId,
      dto.natureId,
      dto.typeId,
      dto.condition,
      dto.description,
    );
    const result = await this.commandBus.execute(command);
    return { id: result.id };
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update an element condition and/or description' })
  @ApiParam({ name: 'id', description: 'Element ID' })
  @ApiOkResponse({ description: 'Element updated' })
  @ApiNotFoundResponse({ description: 'Element not found' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateElementDto,
  ): Promise<{ id: string; condition: string; description: string }> {
    const command = new UpdateElementCommand(id, dto.condition, dto.description);
    return await this.commandBus.execute(command);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete an element' })
  @ApiParam({ name: 'id', description: 'Element ID' })
  @ApiNoContentResponse({ description: 'Element deleted' })
  @ApiNotFoundResponse({ description: 'Element not found' })
  async delete(@Param('id') id: string): Promise<void> {
    const command = new DeleteElementCommand(id);
    await this.commandBus.execute(command);
  }

  @Post(':id/photos')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Upload a photo for an element (max 3 per element)' })
  @ApiConsumes('multipart/form-data')
  @ApiParam({ name: 'id', description: 'Element ID' })
  @ApiCreatedResponse({ description: 'Photo uploaded successfully' })
  @ApiNotFoundResponse({ description: 'Element not found' })
  async uploadPhoto(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<{ photoId: string; storageUrl: string }> {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }
    const command = new UploadElementPhotoCommand(
      id,
      file.buffer,
      file.mimetype,
      file.originalname,
    );
    return await this.commandBus.execute(command);
  }

  private toElementResponseDto(element: ElementDto): ElementResponseDto {
    return {
      id: element.id,
      inspectionId: element.inspectionId,
      roomId: element.roomId,
      natureCode: element.natureCode,
      natureLabel: element.natureLabel,
      typeCode: element.typeCode,
      typeLabel: element.typeLabel,
      condition: element.condition as import('../../domain/value-objects').ElementCondition,
      description: element.description,
      photos: element.photos,
      createdAt: element.createdAt,
      updatedAt: element.updatedAt,
    };
  }
}
