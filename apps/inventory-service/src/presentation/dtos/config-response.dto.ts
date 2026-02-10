import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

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

  @ApiPropertyOptional({
    enum: ['openai', 'anthropic', 'gemini'],
    description: 'LLM provider used for text reformulation (only if llmEnabled)',
  })
  llmProvider?: string;

  @ApiPropertyOptional({
    description: 'LLM model used for text reformulation (only if llmEnabled)',
  })
  llmModel?: string;
}
