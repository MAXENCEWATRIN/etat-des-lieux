import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateRoomDescriptionDto {
  @ApiPropertyOptional({ description: 'Improved transcription text (null to clear)' })
  @IsOptional()
  @IsString()
  @MaxLength(10000)
  improvedTranscription?: string | null;
}

export class RoomDescriptionResponseDto {
  @ApiProperty({ description: 'Room description ID' })
  id!: string;

  @ApiProperty({ description: 'Inspection ID' })
  inspectionId!: string;

  @ApiProperty({ description: 'Room ID' })
  roomId!: string;

  @ApiProperty({ description: 'Room name' })
  roomName!: string;

  @ApiProperty({ description: 'Raw transcription from STT' })
  rawTranscription!: string;

  @ApiPropertyOptional({ description: 'Improved transcription from LLM' })
  improvedTranscription!: string | null;

  @ApiPropertyOptional({ description: 'Audio duration in seconds' })
  audioDurationSeconds!: number | null;

  @ApiProperty({ description: 'Creation date' })
  createdAt!: Date;

  @ApiProperty({ description: 'Last update date' })
  updatedAt!: Date;
}

export class CreateRoomDescriptionResponseDto {
  @ApiProperty({ description: 'Room description ID' })
  id!: string;

  @ApiProperty({ description: 'Raw transcription from STT' })
  rawTranscription!: string;

  @ApiPropertyOptional({ description: 'Improved transcription from LLM' })
  improvedTranscription!: string | null;
}
