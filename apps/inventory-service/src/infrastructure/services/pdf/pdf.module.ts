import { Module, Global } from '@nestjs/common';
import { PdfService } from './pdf.service';
import { PDF_SERVICE } from './pdf.interface';

@Global()
@Module({
  providers: [
    {
      provide: PDF_SERVICE,
      useClass: PdfService,
    },
  ],
  exports: [PDF_SERVICE],
})
export class PdfModule {}
