import { Injectable, Inject, Logger } from '@nestjs/common';
import * as puppeteer from 'puppeteer';
import {
  IPdfService,
  InspectionPdfData,
  PdfGenerationOptions,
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

  async generate(
    data: InspectionPdfData,
    options: PdfGenerationOptions = {},
  ): Promise<PdfGenerationResult> {
    this.logger.log(`Generating PDF for inspection ${data.inspection.id.value}`);

    let browser: puppeteer.Browser | null = null;

    try {
      // Generate HTML from template
      const html = generateInspectionHtml(data, options);

      // Launch Puppeteer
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

      // Set content and wait for rendering
      await page.setContent(html, {
        waitUntil: 'networkidle0',
      });

      // Generate PDF
      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '20mm',
          right: '15mm',
          bottom: '20mm',
          left: '15mm',
        },
      });

      // Convert Uint8Array to Buffer
      const buffer = Buffer.from(pdfBuffer);

      const filename = `inspection-${data.inspection.id.value}-${Date.now()}.pdf`;

      this.logger.log(`PDF generated successfully: ${filename} (${buffer.length} bytes)`);

      return {
        buffer,
        filename,
        size: buffer.length,
      };
    } catch (error) {
      this.logger.error(`Failed to generate PDF: ${error}`);
      throw error;
    } finally {
      if (browser) {
        await browser.close();
      }
    }
  }

  async generateAndUpload(
    data: InspectionPdfData,
    storageKey: string,
    options?: PdfGenerationOptions,
  ): Promise<string> {
    // Generate PDF
    const result = await this.generate(data, options);

    // Upload to storage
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
