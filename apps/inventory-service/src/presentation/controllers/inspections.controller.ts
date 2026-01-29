import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  HttpCode,
  HttpStatus,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiParam,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import {
  CreateInspectionDto,
  AddRoomDto,
  GeneratePdfDto,
  CreateInspectionResponseDto,
  AddRoomResponseDto,
  UploadPhotoResponseDto,
  GeneratePdfResponseDto,
  InspectionListItemDto,
  InspectionDetailDto,
} from '../dtos/inspection.dto';
import {
  CreateInspectionCommand,
  AddRoomCommand,
  UploadPhoto360Command,
  CompleteInspectionCommand,
  GenerateInspectionPdfCommand,
} from '../../application/commands';
import {
  GetInspectionWithHistoryQuery,
  GetPropertyInspectionsQuery,
} from '../../application/queries';

const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB

@Controller('inspections')
@ApiTags('inspections')
export class InspectionsController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get('property/:propertyId')
  @ApiOperation({ summary: 'Get all inspections for a property' })
  @ApiParam({ name: 'propertyId', description: 'Property ID' })
  @ApiOkResponse({ type: [InspectionListItemDto] })
  @ApiNotFoundResponse({ description: 'Property not found' })
  async findByProperty(
    @Param('propertyId') propertyId: string,
  ): Promise<InspectionListItemDto[]> {
    const query = new GetPropertyInspectionsQuery(propertyId);
    return await this.queryBus.execute(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get inspection details with rooms and history' })
  @ApiParam({ name: 'id', description: 'Inspection ID' })
  @ApiOkResponse({ type: InspectionDetailDto })
  @ApiNotFoundResponse({ description: 'Inspection not found' })
  async findById(@Param('id') id: string): Promise<InspectionDetailDto> {
    const query = new GetInspectionWithHistoryQuery(id);
    const result = await this.queryBus.execute(query);

    return {
      id: result.id,
      propertyId: result.propertyId,
      type: result.type,
      status: result.status,
      scheduledDate: result.scheduledDate,
      agentId: result.agentId,
      tenantId: result.tenantId,
      pdfUrl: result.pdfUrl,
      rooms: result.rooms,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new inspection' })
  @ApiCreatedResponse({ type: CreateInspectionResponseDto })
  async create(
    @Body() dto: CreateInspectionDto,
  ): Promise<CreateInspectionResponseDto> {
    const command = new CreateInspectionCommand(
      dto.propertyId,
      dto.type,
      dto.scheduledDate ? new Date(dto.scheduledDate) : null,
    );

    const inspectionId = await this.commandBus.execute(command);
    return { inspectionId };
  }

  @Post(':id/rooms')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Add a room to an inspection' })
  @ApiParam({ name: 'id', description: 'Inspection ID' })
  @ApiCreatedResponse({ type: AddRoomResponseDto })
  @ApiNotFoundResponse({ description: 'Inspection not found' })
  async addRoom(
    @Param('id') id: string,
    @Body() dto: AddRoomDto,
  ): Promise<AddRoomResponseDto> {
    const command = new AddRoomCommand(id, dto.name, dto.orderIndex);
    return await this.commandBus.execute(command);
  }

  @Post(':id/rooms/:roomId/photos')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Upload a 360° photo to a room' })
  @ApiParam({ name: 'id', description: 'Inspection ID' })
  @ApiParam({ name: 'roomId', description: 'Room ID' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: '360° photo file (JPEG, PNG, WebP, HEIC)',
        },
      },
      required: ['file'],
    },
  })
  @ApiCreatedResponse({ type: UploadPhotoResponseDto })
  @ApiNotFoundResponse({ description: 'Inspection or room not found' })
  async uploadPhoto(
    @Param('id') id: string,
    @Param('roomId') roomId: string,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: MAX_FILE_SIZE }),
          new FileTypeValidator({ fileType: /^image\/(jpeg|png|webp|heic|heif)$/ }),
        ],
      }),
    )
    file: Express.Multer.File,
  ): Promise<UploadPhotoResponseDto> {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    const command = new UploadPhoto360Command(
      id,
      roomId,
      file.buffer,
      file.mimetype,
      file.originalname,
    );

    return await this.commandBus.execute(command);
  }

  @Post(':id/complete')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Complete an inspection' })
  @ApiParam({ name: 'id', description: 'Inspection ID' })
  @ApiNoContentResponse({ description: 'Inspection completed' })
  @ApiNotFoundResponse({ description: 'Inspection not found' })
  async complete(@Param('id') id: string): Promise<void> {
    const command = new CompleteInspectionCommand(id);
    await this.commandBus.execute(command);
  }

  @Post(':id/generate-pdf')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Generate PDF report for an inspection' })
  @ApiParam({ name: 'id', description: 'Inspection ID' })
  @ApiOkResponse({ type: GeneratePdfResponseDto })
  @ApiNotFoundResponse({ description: 'Inspection not found' })
  async generatePdf(
    @Param('id') id: string,
    @Body() dto: GeneratePdfDto,
  ): Promise<GeneratePdfResponseDto> {
    const command = new GenerateInspectionPdfCommand(id, dto.includePhotos ?? true);
    return await this.commandBus.execute(command);
  }
}
