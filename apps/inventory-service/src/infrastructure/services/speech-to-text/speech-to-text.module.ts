import { Module, Global } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SPEECH_TO_TEXT_SERVICE } from './speech-to-text.interface';
import { MockSpeechToTextService } from './mock-speech-to-text.service';
import { WhisperSpeechToTextService } from './whisper-speech-to-text.service';

@Global()
@Module({
  providers: [
    {
      provide: SPEECH_TO_TEXT_SERVICE,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const provider = configService.get<string>('SPEECH_TO_TEXT_PROVIDER', 'mock');

        if (provider === 'whisper') {
          return new WhisperSpeechToTextService(configService);
        }

        return new MockSpeechToTextService();
      },
    },
  ],
  exports: [SPEECH_TO_TEXT_SERVICE],
})
export class SpeechToTextModule {}
