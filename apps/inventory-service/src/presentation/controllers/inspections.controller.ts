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
  AudioSegmentResponseDto,
  FinalizeRoomResponseDto,
  FreezeRoomResponseDto,
  RoomDetailResponseDto,
  InspectionReportResponseDto,
} from '../dtos/inspection.dto';
import {
  CreateInspectionCommand,
  AddRoomCommand,
  UploadPhoto360Command,
  CompleteInspectionCommand,
  GenerateInspectionPdfCommand,
  CreateRoomDescriptionCommand,
  FinalizeRoomCommand,
  FreezeRoomCommand,
} from '../../application/commands';
import {
  GetInspectionWithHistoryQuery,
  GetPropertyInspectionsQuery,
  GetRoomDetailQuery,
  GetInspectionReportQuery,
} from '../../application/queries';

const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB
const MAX_AUDIO_SIZE = 20 * 1024 * 1024; // 20MB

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

  @Get(':id/report')
  @ApiOperation({ summary: 'Get structured inspection report (COMPLETED or SIGNED only)' })
  @ApiParam({ name: 'id', description: 'Inspection ID' })
  @ApiOkResponse({ type: InspectionReportResponseDto })
  @ApiNotFoundResponse({ description: 'Inspection not found' })
  async getReport(@Param('id') id: string): Promise<InspectionReportResponseDto> {
    const query = new GetInspectionReportQuery(id);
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

  // ---- Room workflow endpoints (M016) ----

  @Get(':inspectionId/rooms/:roomId')
  @ApiOperation({ summary: 'Get room detail with audio segments and attention points' })
  @ApiParam({ name: 'inspectionId', description: 'Inspection ID' })
  @ApiParam({ name: 'roomId', description: 'Room ID' })
  @ApiOkResponse({ type: RoomDetailResponseDto })
  @ApiNotFoundResponse({ description: 'Inspection or room not found' })
  async getRoomDetail(
    @Param('inspectionId') inspectionId: string,
    @Param('roomId') roomId: string,
  ): Promise<RoomDetailResponseDto> {
    const query = new GetRoomDetailQuery(inspectionId, roomId);
    return await this.queryBus.execute(query);
  }

  @Post(':inspectionId/rooms/:roomId/audio-segments')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FileInterceptor('audio'))
  @ApiOperation({ summary: 'Record an audio segment for a room (STT transcription only)' })
  @ApiParam({ name: 'inspectionId', description: 'Inspection ID' })
  @ApiParam({ name: 'roomId', description: 'Room ID' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        audio: { type: 'string', format: 'binary', description: 'Audio file (WebM, MP3, WAV, max 20MB)' },
        roomName: { type: 'string', description: 'Room name (used for STT context)' },
      },
      required: ['audio', 'roomName'],
    },
  })
  @ApiCreatedResponse({ type: AudioSegmentResponseDto })
  @ApiNotFoundResponse({ description: 'Inspection not found' })
  async addAudioSegment(
    @Param('inspectionId') inspectionId: string,
    @Param('roomId') roomId: string,
    @UploadedFile(
      new ParseFilePipe({
        validators: [new MaxFileSizeValidator({ maxSize: MAX_AUDIO_SIZE })],
      }),
    )
    file: Express.Multer.File,
    @Body('roomName') roomName: string,
  ): Promise<AudioSegmentResponseDto> {
    if (!file) {
      throw new BadRequestException('Audio file is required');
    }
    if (!file.mimetype.startsWith('audio/')) {
      throw new BadRequestException(
        'Invalid file type: ' + file.mimetype + '. Expected an audio file.',
      );
    }
    if (!roomName || roomName.trim().length === 0) {
      throw new BadRequestException('roomName is required');
    }

    const command = new CreateRoomDescriptionCommand(
      inspectionId,
      roomId,
      roomName.trim(),
      file.buffer,
    );

    const result = await this.commandBus.execute(command);
    return {
      id: result.id,
      rawTranscription: result.rawTranscription,
      audioDurationSeconds: result.audioDurationSeconds,
      orderIndex: result.orderIndex,
      createdAt: new Date(),
    };
  }

  @Post(':inspectionId/rooms/:roomId/finalize')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Finalize a room: run AI consolidation on all audio segments' })
  @ApiParam({ name: 'inspectionId', description: 'Inspection ID' })
  @ApiParam({ name: 'roomId', description: 'Room ID' })
  @ApiOkResponse({ type: FinalizeRoomResponseDto })
  @ApiNotFoundResponse({ description: 'Inspection or room not found' })
  async finalizeRoom(
    @Param('inspectionId') inspectionId: string,
    @Param('roomId') roomId: string,
  ): Promise<FinalizeRoomResponseDto> {
    const command = new FinalizeRoomCommand(inspectionId, roomId);
    return await this.commandBus.execute(command);
  }

  @Post(':inspectionId/rooms/:roomId/freeze')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Freeze a room: enrich and lock the consolidation text' })
  @ApiParam({ name: 'inspectionId', description: 'Inspection ID' })
  @ApiParam({ name: 'roomId', description: 'Room ID' })
  @ApiOkResponse({ type: FreezeRoomResponseDto })
  @ApiNotFoundResponse({ description: 'Inspection or room not found' })
  async freezeRoom(
    @Param('inspectionId') inspectionId: string,
    @Param('roomId') roomId: string,
  ): Promise<FreezeRoomResponseDto> {
    const command = new FreezeRoomCommand(inspectionId, roomId);
    return await this.commandBus.execute(command);
  }
}
