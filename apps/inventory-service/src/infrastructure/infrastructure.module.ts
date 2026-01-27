import { Module, Global } from '@nestjs/common';
import { DrizzleModule } from './persistence/drizzle/drizzle.module';
import { RepositoriesModule } from './persistence/repositories/repositories.module';
import { SpeechToTextModule } from './services/speech-to-text/speech-to-text.module';
import { StorageModule } from './services/storage/storage.module';

@Global()
@Module({
  imports: [DrizzleModule, RepositoriesModule, SpeechToTextModule, StorageModule],
  exports: [DrizzleModule, RepositoriesModule, SpeechToTextModule, StorageModule],
})
export class InfrastructureModule {}
