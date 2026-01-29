import { InventoryInspection } from '../../../domain/aggregates';
import { Property } from '../../../domain/repositories';

export interface PdfGenerationOptions {
  includePhotos?: boolean;
  photoSize?: 'small' | 'medium' | 'large';
  locale?: string;
}

export interface PdfGenerationResult {
  buffer: Buffer;
  filename: string;
  size: number;
}

export interface InspectionPdfData {
  inspection: InventoryInspection;
  property: Property;
}

export interface IPdfService {
  /**
   * Generate PDF from inspection data
   * @param data - Inspection and property data
   * @param options - PDF generation options
   * @returns PDF buffer with metadata
   */
  generate(data: InspectionPdfData, options?: PdfGenerationOptions): Promise<PdfGenerationResult>;

  /**
   * Generate and upload PDF to storage
   * @param data - Inspection and property data
   * @param storageKey - Where to store in S3
   * @param options - PDF generation options
   * @returns URL to generated PDF
   */
  generateAndUpload(
    data: InspectionPdfData,
    storageKey: string,
    options?: PdfGenerationOptions,
  ): Promise<string>;
}

export const PDF_SERVICE = Symbol('IPdfService');
