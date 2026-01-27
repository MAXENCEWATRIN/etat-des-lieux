import { Module, Global } from '@nestjs/common';
import { DrizzleModule } from './persistence/drizzle/drizzle.module';

@Global()
@Module({
  imports: [DrizzleModule],
  exports: [DrizzleModule],
})
export class InfrastructureModule {}
