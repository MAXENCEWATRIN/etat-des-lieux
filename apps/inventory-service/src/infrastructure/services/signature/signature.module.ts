import { Module, Global } from '@nestjs/common';
import { SIGNATURE_SERVICE } from './signature.interface';
import { PdfLibSignatureService } from './pdf-lib-signature.service';

@Global()
@Module({
  providers: [
    {
      provide: SIGNATURE_SERVICE,
      useClass: PdfLibSignatureService,
    },
  ],
  exports: [SIGNATURE_SERVICE],
})
export class SignatureModule {}
