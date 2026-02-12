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
import {
  UpdateRoomDescriptionDto,
  RoomDescriptionResponseDto,
  CreateRoomDescriptionResponseDto,
} from '../dtos/room-description.dto';
import { CreateRoomDescriptionCommand } from '../../application/commands';
import { UpdateRoomDescriptionCommand } from '../../application/commands';
import { DeleteRoomDescriptionCommand } from '../../application/commands';
import {
  GetRoomDescriptionsByInspectionQuery,
  GetRoomDescriptionsByPropertyQuery,
} from '../../application/queries';

const MAX_AUDIO_SIZE = 10 * 1024 * 1024; // 10MB

@Controller('room-descriptions')
@ApiTags('room-descriptions')
export class RoomDescriptionsController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post('inspections/:inspectionId/rooms/:roomId')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FileInterceptor('audio'))
  @ApiOperation({ summary: 'Create a room description from audio recording' })
  @ApiParam({ name: 'inspectionId', description: 'Inspection ID' })
  @ApiParam({ name: 'roomId', description: 'Room ID' })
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
        roomName: {
          type: 'string',
          description: 'Room name',
        },
      },
      required: ['audio', 'roomName'],
    },
  })
  @ApiCreatedResponse({ type: CreateRoomDescriptionResponseDto })
  async create(
    @Param('inspectionId') inspectionId: string,
    @Param('roomId') roomId: string,
    @UploadedFile() file: Express.Multer.File,
    @Body('roomName') roomName: string,
  ): Promise<CreateRoomDescriptionResponseDto> {
    if (!file) {
      throw new BadRequestException('Audio file is required');
    }

    if (file.size > MAX_AUDIO_SIZE) {
      throw new BadRequestException('Audio file too large (max 10MB)');
    }

    if (!roomName) {
      throw new BadRequestException('roomName is required');
    }

    const command = new CreateRoomDescriptionCommand(
      inspectionId,
      roomId,
      roomName,
      file.buffer,
    );

    return await this.commandBus.execute(command);
  }

  @Get('inspections/:inspectionId')
  @ApiOperation({ summary: 'Get room descriptions for an inspection' })
  @ApiParam({ name: 'inspectionId', description: 'Inspection ID' })
  @ApiOkResponse({ type: [RoomDescriptionResponseDto] })
  async findByInspection(
    @Param('inspectionId') inspectionId: string,
  ): Promise<RoomDescriptionResponseDto[]> {
    const query = new GetRoomDescriptionsByInspectionQuery(inspectionId);
    return await this.queryBus.execute(query);
  }

  @Get('properties/:propertyId')
  @ApiOperation({ summary: 'Get room descriptions for a property' })
  @ApiParam({ name: 'propertyId', description: 'Property ID' })
  @ApiOkResponse({ type: [RoomDescriptionResponseDto] })
  async findByProperty(
    @Param('propertyId') propertyId: string,
  ): Promise<RoomDescriptionResponseDto[]> {
    const query = new GetRoomDescriptionsByPropertyQuery(propertyId);
    return await this.queryBus.execute(query);
  }

  @Patch(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Update improved transcription' })
  @ApiParam({ name: 'id', description: 'Room description ID' })
  @ApiNotFoundResponse({ description: 'Room description not found' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateRoomDescriptionDto,
  ): Promise<void> {
    const command = new UpdateRoomDescriptionCommand(
      id,
      dto.improvedTranscription ?? null,
    );
    await this.commandBus.execute(command);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a room description' })
  @ApiParam({ name: 'id', description: 'Room description ID' })
  @ApiNotFoundResponse({ description: 'Room description not found' })
  async remove(@Param('id') id: string): Promise<void> {
    const command = new DeleteRoomDescriptionCommand(id);
    await this.commandBus.execute(command);
  }
}
