import { resolve } from 'path';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CqrsModule } from '@nestjs/cqrs';
import { InfrastructureModule } from './infrastructure/infrastructure.module';
import { ApplicationModule } from './application/application.module';
import { PresentationModule } from './presentation/presentation.module';

// CWD is apps/inventory-service/ — resolve .env relative to monorepo root
const ROOT_DIR = resolve(process.cwd(), '..', '..');

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [
        resolve(ROOT_DIR, '.env.local'),
        resolve(ROOT_DIR, '.env'),
      ],
    }),
    CqrsModule.forRoot(),
    InfrastructureModule,
    ApplicationModule,
    PresentationModule,
  ],
})
export class AppModule {}
