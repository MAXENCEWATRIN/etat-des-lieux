import {
  Controller,
  Get,
  Post,
  Put,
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
  ApplyRoomElementsDto,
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
  ApplyRoomElementsResponseDto,
  UpsertFurnitureAssessmentDto,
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
  ApplyRoomElementsCommand,
  CancelRoomFinalizeCommand,
  UpsertFurnitureAssessmentCommand,
} from '../../application/commands';
import {
  GetInspectionWithHistoryQuery,
  GetPropertyInspectionsQuery,
  GetRoomDetailQuery,
  GetInspectionReportQuery,
  GetRoomFurnitureAssessmentsQuery,
} from '../../application/queries';
import { FinalizeRoomResult } from '../../application/commands/finalize-room';
import { ApplyRoomElementsResult } from '../../application/commands/apply-room-elements';
import { RoomDetailDto } from '../../application/queries/get-room-detail';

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
      canAddRoom: result.canAddRoom,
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
  ): Promise<GeneratePdfResponseDto> {
    const command = new GenerateInspectionPdfCommand(id);
    return await this.commandBus.execute(command);
  }

  // ---- Room workflow endpoints (M016) ----

  @Get(':inspectionId/rooms/:roomId')
  @ApiOperation({ summary: 'Get room detail with audio segments and elements' })
  @ApiParam({ name: 'inspectionId', description: 'Inspection ID' })
  @ApiParam({ name: 'roomId', description: 'Room ID' })
  @ApiOkResponse({ type: RoomDetailResponseDto })
  @ApiNotFoundResponse({ description: 'Inspection or room not found' })
  async getRoomDetail(
    @Param('inspectionId') inspectionId: string,
    @Param('roomId') roomId: string,
  ): Promise<RoomDetailResponseDto> {
    const query = new GetRoomDetailQuery(inspectionId, roomId);
    const result: RoomDetailDto = await this.queryBus.execute(query);

    return {
      id: result.id,
      name: result.name,
      status: result.status,
      orderIndex: result.orderIndex,
      consolidationText: result.consolidationText,
      enrichedConsolidationText: result.enrichedConsolidationText,
      photos360: result.photos360.map((p) => ({
        id: p.id,
        storageUrl: p.storageUrl,
        thumbnailUrl: p.thumbnailUrl,
        capturedAt: p.capturedAt,
      })),
      audioSegments: result.audioSegments.map((s) => ({
        id: s.id,
        rawTranscription: s.rawTranscription,
        audioDurationSeconds: s.audioDurationSeconds,
        orderIndex: s.orderIndex,
        createdAt: s.createdAt,
      })),
      elements: result.elements.map((e) => ({
        id: e.id,
        natureCode: e.natureCode,
        natureLabel: e.natureLabel,
        typeCode: e.typeCode,
        typeLabel: e.typeLabel,
        condition: e.condition as import('../../domain/value-objects').ElementCondition,
        description: e.description,
        createdAt: e.createdAt,
        updatedAt: e.updatedAt,
      })),
    };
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
    const result: FinalizeRoomResult = await this.commandBus.execute(command);
    return {
      consolidationText: result.consolidationText,
      candidates: result.candidates,
      existingElements: result.existingElements,
      furnitureCandidates: result.furnitureCandidates ?? [],
    };
  }

  @Post(':inspectionId/rooms/:roomId/cancel-finalize')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Cancel room finalization and reset to OPEN status' })
  @ApiParam({ name: 'inspectionId', description: 'Inspection ID' })
  @ApiParam({ name: 'roomId', description: 'Room ID' })
  @ApiNoContentResponse({ description: 'Room reset to OPEN' })
  @ApiNotFoundResponse({ description: 'Inspection or room not found' })
  async cancelRoomFinalize(
    @Param('inspectionId') inspectionId: string,
    @Param('roomId') roomId: string,
  ): Promise<void> {
    const command = new CancelRoomFinalizeCommand(inspectionId, roomId);
    await this.commandBus.execute(command);
  }

  @Post(':inspectionId/rooms/:roomId/apply-elements')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Apply reviewed element actions (create/update/delete) and complete room finalization' })
  @ApiParam({ name: 'inspectionId', description: 'Inspection ID' })
  @ApiParam({ name: 'roomId', description: 'Room ID' })
  @ApiOkResponse({ type: ApplyRoomElementsResponseDto })
  @ApiNotFoundResponse({ description: 'Inspection or room not found' })
  async applyRoomElements(
    @Param('inspectionId') inspectionId: string,
    @Param('roomId') roomId: string,
    @Body() dto: ApplyRoomElementsDto,
  ): Promise<ApplyRoomElementsResponseDto> {
    const command = new ApplyRoomElementsCommand(
      inspectionId,
      roomId,
      dto.elements,
      dto.consolidationText,
    );
    const result: ApplyRoomElementsResult = await this.commandBus.execute(command);
    return result;
  }

  @Get(':inspectionId/rooms/:roomId/furniture')
  @ApiOperation({ summary: 'Get furniture assessments for a room within an inspection' })
  @ApiParam({ name: 'inspectionId', description: 'Inspection ID' })
  @ApiParam({ name: 'roomId', description: 'Room ID' })
  @ApiOkResponse({ description: 'List of furniture assessments with reference data' })
  @ApiNotFoundResponse({ description: 'Inspection or room not found' })
  async getRoomFurniture(
    @Param('inspectionId') inspectionId: string,
    @Param('roomId') roomId: string,
  ) {
    return this.queryBus.execute(new GetRoomFurnitureAssessmentsQuery(inspectionId, roomId));
  }

  @Put(':inspectionId/rooms/:roomId/furniture/:furnitureItemId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Upsert a furniture assessment for a specific item in a room' })
  @ApiParam({ name: 'inspectionId', description: 'Inspection ID' })
  @ApiParam({ name: 'roomId', description: 'Room ID' })
  @ApiParam({ name: 'furnitureItemId', description: 'Furniture item ID' })
  @ApiOkResponse({ description: 'Furniture assessment upserted' })
  @ApiNotFoundResponse({ description: 'Furniture item not found' })
  async upsertFurnitureAssessment(
    @Param('inspectionId') inspectionId: string,
    @Param('roomId') roomId: string,
    @Param('furnitureItemId') furnitureItemId: string,
    @Body() body: UpsertFurnitureAssessmentDto,
  ) {
    return this.commandBus.execute(
      new UpsertFurnitureAssessmentCommand(inspectionId, roomId, furnitureItemId, body),
    );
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
