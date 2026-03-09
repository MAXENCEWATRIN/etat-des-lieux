import { InspectionType } from '@inventory-poc/shared-kernel';
import { EnergyInfo, KeySet } from '../../../domain/repositories';

export interface AgencyInfo {
  name: string;
  address: string;
  phone: string;
  email: string;
}

export interface TenantInfo {
  firstName: string;
  lastName: string;
}

export interface BuildingInfo {
  floor: string | null;
  apartmentNumber: string | null;
  digicode: string | null;
  buildingNumber: string | null;
}

export interface PdfElementPhoto {
  storageUrl: string;
  thumbnailUrl: string | null;
}

export interface PdfElementData {
  typeLabel: string;
  condition: string;
  conditionLabel: string;
  description: string;
  photos: PdfElementPhoto[];
}

export interface PdfNatureGroup {
  natureLabel: string;
  elements: PdfElementData[];
}

export interface PdfFurnitureItemData {
  label: string;
  categoryLabel: string;
  expectedQuantity: number;
  observedQuantity: number;
  condition: string;
  comment: string | null;
}

export interface PdfRoomData {
  name: string;
  orderIndex: number;
  aiSummary: string | null;
  elementsByNature: PdfNatureGroup[];
  furnitureItems?: PdfFurnitureItemData[];
}

export interface InspectionPdfData {
  inspectionId: string;
  inspectionType: InspectionType;
  scheduledDate: Date | null;
  globalSummary: string | null;
  propertyAddress: string;
  propertyType: string;
  surfaceM2: number | null;
  ownerName: string | null;
  buildingInfo: BuildingInfo;
  energyInfo: EnergyInfo | null;
  keySets: KeySet[];
  agency: AgencyInfo;
  tenant: TenantInfo | null;
  rooms: PdfRoomData[];
}

export interface PdfGenerationResult {
  buffer: Buffer;
  filename: string;
  size: number;
}

export interface IPdfService {
  generate(data: InspectionPdfData): Promise<PdfGenerationResult>;
  generateAndUpload(data: InspectionPdfData, storageKey: string): Promise<string>;
}

export const PDF_SERVICE = Symbol('IPdfService');
