import { Module, Global } from '@nestjs/common';
import { DrizzleModule } from './persistence/drizzle/drizzle.module';
import { RepositoriesModule } from './persistence/repositories/repositories.module';
import { SpeechToTextModule } from './services/speech-to-text/speech-to-text.module';
import { TextReformulationModule } from './services/text-reformulation/text-reformulation.module';
import { StorageModule } from './services/storage/storage.module';
import { PdfModule } from './services/pdf/pdf.module';
import { LlmAgentModule } from './services/llm-agent/llm-agent.module';
import { EmailModule } from './services/email/email.module';
import { SignatureModule } from './services/signature/signature.module';

@Global()
@Module({
  imports: [
    DrizzleModule,
    RepositoriesModule,
    SpeechToTextModule,
    TextReformulationModule,
    StorageModule,
    PdfModule,
    LlmAgentModule,
    EmailModule,
    SignatureModule,
  ],
  exports: [
    DrizzleModule,
    RepositoriesModule,
    SpeechToTextModule,
    TextReformulationModule,
    StorageModule,
    PdfModule,
    LlmAgentModule,
    EmailModule,
    SignatureModule,
  ],
})
export class InfrastructureModule {}
