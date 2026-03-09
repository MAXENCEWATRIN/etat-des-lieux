import { Injectable, Inject, Logger } from '@nestjs/common';
import * as puppeteer from 'puppeteer';
import {
  IPdfService,
  InspectionPdfData,
  PdfGenerationResult,
} from './pdf.interface';
import { IStorageService, STORAGE_SERVICE } from '../storage/storage.interface';
import { generateInspectionHtml } from './pdf-template';

@Injectable()
export class PdfService implements IPdfService {
  private readonly logger = new Logger(PdfService.name);

  constructor(
    @Inject(STORAGE_SERVICE)
    private readonly storageService: IStorageService,
  ) {}

  async generate(data: InspectionPdfData): Promise<PdfGenerationResult> {
    this.logger.log(`Generating PDF for inspection ${data.inspectionId}`);

    let browser: puppeteer.Browser | null = null;

    try {
      const html = generateInspectionHtml(data);

      browser = await puppeteer.launch({
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-gpu',
        ],
      });

      const page = await browser.newPage();

      await page.setContent(html, {
        waitUntil: 'networkidle0',
      });

      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        displayHeaderFooter: true,
        headerTemplate: '<div></div>',
        footerTemplate: `
          <div style="width: 100%; text-align: center; font-size: 8px; color: #9ca3af; padding: 5px 0;">
            Page <span class="pageNumber"></span> / <span class="totalPages"></span>
          </div>
        `,
        margin: {
          top: '15mm',
          right: '10mm',
          bottom: '15mm',
          left: '10mm',
        },
      });

      const buffer = Buffer.from(pdfBuffer);
      const filename = `inspection-${data.inspectionId}-${Date.now()}.pdf`;

      this.logger.log(`PDF generated successfully: ${filename} (${buffer.length} bytes)`);

      return { buffer, filename, size: buffer.length };
    } catch (error) {
      this.logger.error(`Failed to generate PDF: ${error}`);
      throw error;
    } finally {
      if (browser) {
        await browser.close();
      }
    }
  }

  async generateAndUpload(data: InspectionPdfData, storageKey: string): Promise<string> {
    const result = await this.generate(data);

    this.logger.log(`Uploading PDF to storage: ${storageKey}`);
    const uploadResult = await this.storageService.upload(
      storageKey,
      result.buffer,
      'application/pdf',
    );

    this.logger.log(`PDF uploaded successfully: ${uploadResult.url}`);

    return uploadResult.url;
  }
}
