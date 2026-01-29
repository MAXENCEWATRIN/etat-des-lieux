import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { Inject, NotFoundException } from '@nestjs/common';
import { GenerateInspectionPdfCommand } from './generate-inspection-pdf.command';
import {
  IInspectionRepository,
  INSPECTION_REPOSITORY,
  IPropertyRepository,
  PROPERTY_REPOSITORY,
} from '../../../domain/repositories';
import { InspectionId } from '../../../domain/identifiers';
import { InspectionNotFoundException } from '../../../domain/exceptions';
import { IPdfService, PDF_SERVICE } from '../../../infrastructure/services/pdf';

export interface GenerateInspectionPdfResult {
  pdfUrl: string;
  inspectionId: string;
}

@CommandHandler(GenerateInspectionPdfCommand)
export class GenerateInspectionPdfHandler
  implements ICommandHandler<GenerateInspectionPdfCommand, GenerateInspectionPdfResult>
{
  constructor(
    @Inject(INSPECTION_REPOSITORY)
    private readonly inspectionRepository: IInspectionRepository,
    @Inject(PROPERTY_REPOSITORY)
    private readonly propertyRepository: IPropertyRepository,
    @Inject(PDF_SERVICE)
    private readonly pdfService: IPdfService,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: GenerateInspectionPdfCommand): Promise<GenerateInspectionPdfResult> {
    const inspectionId = InspectionId.fromString(command.inspectionId);

    // Retrieve inspection
    const inspection = await this.inspectionRepository.findById(inspectionId);
    if (!inspection) {
      throw new InspectionNotFoundException(command.inspectionId);
    }

    // Retrieve property
    const property = await this.propertyRepository.findById(inspection.propertyId);
    if (!property) {
      throw new NotFoundException(`Property ${inspection.propertyId.value} not found`);
    }

    // Generate and upload PDF
    const storageKey = `inspections/${command.inspectionId}/report-${Date.now()}.pdf`;
    const pdfUrl = await this.pdfService.generateAndUpload(
      { inspection, property },
      storageKey,
      { includePhotos: command.includePhotos },
    );

    // Update inspection with PDF URL
    inspection.setPdfUrl(pdfUrl);
    await this.inspectionRepository.save(inspection);

    // Publish events
    inspection.domainEvents.forEach((event) => this.eventBus.publish(event));

    return {
      pdfUrl,
      inspectionId: command.inspectionId,
    };
  }
}
