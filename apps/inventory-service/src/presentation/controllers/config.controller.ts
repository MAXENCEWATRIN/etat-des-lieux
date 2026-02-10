import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiOkResponse } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { ConfigResponseDto } from '../dtos/config-response.dto';

@Controller('config')
@ApiTags('config')
export class ConfigController {
  constructor(private readonly configService: ConfigService) {}

  @Get()
  @ApiOperation({ summary: 'Get application configuration for frontend' })
  @ApiOkResponse({ type: ConfigResponseDto })
  getConfig(): ConfigResponseDto {
    const speechToTextProvider = this.configService.get<string>(
      'SPEECH_TO_TEXT_PROVIDER',
      'mock',
    );
    const llmEnabled = this.configService.get<string>('LLM_ENABLED', 'false') === 'true';

    return {
      speechToTextMode: speechToTextProvider === 'whisper' ? 'whisper' : 'mock',
      llmEnabled,
      llmProvider: llmEnabled
        ? this.configService.get<string>('LLM_PROVIDER', 'openai')
        : undefined,
      llmModel: llmEnabled
        ? this.configService.get<string>('LLM_MODEL', 'gpt-4.1-mini')
        : undefined,
    };
  }
}
