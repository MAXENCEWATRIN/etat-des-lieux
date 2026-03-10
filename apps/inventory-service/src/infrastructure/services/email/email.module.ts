import { Module, Global } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EMAIL_SERVICE } from './email.interface';
import { MockEmailService } from './mock-email.service';
import { NodemailerEmailService } from './nodemailer-email.service';

@Global()
@Module({
  providers: [
    {
      provide: EMAIL_SERVICE,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const provider = configService.get<string>('EMAIL_PROVIDER', 'mock');

        if (provider === 'smtp') {
          return new NodemailerEmailService(configService);
        }

        return new MockEmailService();
      },
    },
  ],
  exports: [EMAIL_SERVICE],
})
export class EmailModule {}
