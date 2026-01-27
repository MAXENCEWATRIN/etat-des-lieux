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
  Inject,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiParam,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { PointCategory } from '@inventory-poc/shared-kernel';
import {
  CreateAttentionPointDto,
  ReviewAttentionPointDto,
  ReviewResponseDto,
  AttentionPointResponseDto,
  AttentionPointDetailDto,
} from '../dtos/attention-point.dto';
import {
  IAttentionPointRepository,
  ATTENTION_POINT_REPOSITORY,
} from '../../domain/repositories';
import { PropertyId } from '../../domain/identifiers';
import { AttentionPoint } from '../../domain/entities';
import { ReviewAttentionPointCommand } from '../../application/commands';
import { GetAttentionPointHistoryQuery } from '../../application/queries';

const MAX_AUDIO_SIZE = 10 * 1024 * 1024; // 10MB

@Controller('attention-points')
@ApiTags('attention-points')
export class AttentionPointsController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
    @Inject(ATTENTION_POINT_REPOSITORY)
    private readonly attentionPointRepository: IAttentionPointRepository,
  ) {}

  @Get('property/:propertyId')
  @ApiOperation({ summary: 'Get all attention points for a property' })
  @ApiParam({ name: 'propertyId', description: 'Property ID' })
  @ApiOkResponse({ type: [AttentionPointResponseDto] })
  async findByProperty(
    @Param('propertyId') propertyId: string,
  ): Promise<AttentionPointResponseDto[]> {
    const propId = PropertyId.fromString(propertyId);
    const points = await this.attentionPointRepository.findByPropertyId(propId);
    return points.map((p) => this.toResponseDto(p));
  }

  @Get('property/:propertyId/open')
  @ApiOperation({ summary: 'Get open attention points for a property' })
  @ApiParam({ name: 'propertyId', description: 'Property ID' })
  @ApiOkResponse({ type: [AttentionPointResponseDto] })
  async findOpenByProperty(
    @Param('propertyId') propertyId: string,
  ): Promise<AttentionPointResponseDto[]> {
    const propId = PropertyId.fromString(propertyId);
    const points = await this.attentionPointRepository.findOpenByPropertyId(propId);
    return points.map((p) => this.toResponseDto(p));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get attention point details with review history' })
  @ApiParam({ name: 'id', description: 'Attention point ID' })
  @ApiOkResponse({ type: AttentionPointDetailDto })
  @ApiNotFoundResponse({ description: 'Attention point not found' })
  async findById(@Param('id') id: string): Promise<AttentionPointDetailDto> {
    const query = new GetAttentionPointHistoryQuery(id);
    return await this.queryBus.execute(query);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new attention point' })
  @ApiCreatedResponse({ type: AttentionPointResponseDto })
  async create(
    @Body() dto: CreateAttentionPointDto,
  ): Promise<AttentionPointResponseDto> {
    const propertyId = PropertyId.fromString(dto.propertyId);

    const attentionPoint = AttentionPoint.create(
      propertyId,
      dto.roomName,
      dto.category as PointCategory,
      dto.description,
    );

    await this.attentionPointRepository.save(attentionPoint);
    return this.toResponseDto(attentionPoint);
  }

  @Post(':id/review')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Review an attention point with text input' })
  @ApiParam({ name: 'id', description: 'Attention point ID' })
  @ApiOkResponse({ type: ReviewResponseDto })
  @ApiNotFoundResponse({ description: 'Attention point not found' })
  async reviewWithText(
    @Param('id') id: string,
    @Body() dto: ReviewAttentionPointDto,
  ): Promise<ReviewResponseDto> {
    if (!dto.textInput) {
      throw new BadRequestException('textInput is required for text review');
    }

    const command = new ReviewAttentionPointCommand(
      dto.inspectionId,
      id,
      dto.newStatus,
      null,
      dto.textInput,
      dto.photos360Ids ?? [],
    );

    return await this.commandBus.execute(command);
  }

  @Post(':id/review/audio')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(FileInterceptor('audio'))
  @ApiOperation({ summary: 'Review an attention point with audio input (Whisper mode)' })
  @ApiParam({ name: 'id', description: 'Attention point ID' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        audio: {
          type: 'string',
          format: 'binary',
          description: 'Audio file (WebM, MP3, WAV)',
        },
        inspectionId: {
          type: 'string',
          description: 'Inspection ID',
        },
        newStatus: {
          type: 'string',
          enum: ['OPEN', 'STABLE', 'IMPROVED', 'WORSENED', 'CLOSED'],
          description: 'New status after review',
        },
        photos360Ids: {
          type: 'string',
          description: 'Comma-separated photo IDs (optional)',
        },
      },
      required: ['audio', 'inspectionId', 'newStatus'],
    },
  })
  @ApiOkResponse({ type: ReviewResponseDto })
  @ApiNotFoundResponse({ description: 'Attention point not found' })
  async reviewWithAudio(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body('inspectionId') inspectionId: string,
    @Body('newStatus') newStatus: string,
    @Body('photos360Ids') photos360IdsStr?: string,
  ): Promise<ReviewResponseDto> {
    if (!file) {
      throw new BadRequestException('Audio file is required');
    }

    if (file.size > MAX_AUDIO_SIZE) {
      throw new BadRequestException('Audio file too large (max 10MB)');
    }

    if (!inspectionId) {
      throw new BadRequestException('inspectionId is required');
    }

    if (!newStatus) {
      throw new BadRequestException('newStatus is required');
    }

    const photos360Ids = photos360IdsStr
      ? photos360IdsStr.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

    const command = new ReviewAttentionPointCommand(
      inspectionId,
      id,
      newStatus as import('@inventory-poc/shared-kernel').PointStatus,
      file.buffer,
      null,
      photos360Ids,
    );

    return await this.commandBus.execute(command);
  }

  private toResponseDto(point: AttentionPoint): AttentionPointResponseDto {
    return {
      id: point.id.value,
      propertyId: point.propertyId.value,
      roomName: point.roomName,
      category: point.category,
      currentStatus: point.currentStatus,
      currentDescription: point.currentDescription,
      isClosed: point.isClosed,
      createdAt: point.createdAt,
      updatedAt: point.updatedAt,
    };
  }
}
