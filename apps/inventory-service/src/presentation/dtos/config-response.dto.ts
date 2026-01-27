import { ApiProperty } from '@nestjs/swagger';

export class ConfigResponseDto {
  @ApiProperty({
    enum: ['mock', 'whisper'],
    description: 'Speech-to-text mode: mock (text input) or whisper (audio recording)',
  })
  speechToTextMode!: 'mock' | 'whisper';

  @ApiProperty({
    description: 'Whether LLM reformulation is enabled',
  })
  llmEnabled!: boolean;
}
