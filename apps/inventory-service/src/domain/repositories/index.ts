export {
  IInspectionRepository,
  INSPECTION_REPOSITORY,
} from './inspection.repository.interface';

export {
  IPropertyRepository,
  PROPERTY_REPOSITORY,
  Property,
} from './property.repository.interface';

export type { EnergyInfo, KeySet } from './property.repository.interface';

export {
  IRoomDescriptionRepository,
  ROOM_DESCRIPTION_REPOSITORY,
} from './room-description.repository.interface';

export {
  IElementRepository,
  ELEMENT_REPOSITORY,
} from './element.repository.interface';

export {
  IElementReferenceRepository,
  ELEMENT_REFERENCE_REPOSITORY,
  type ElementNatureRef,
  type ElementTypeRef,
} from './element-reference.repository.interface';

export {
  IFurnitureReferenceRepository,
  FURNITURE_REFERENCE_REPOSITORY,
  type FurnitureCategoryRef,
  type FurnitureCatalogItemRef,
} from './furniture-reference.repository.interface';

export {
  IFurnitureItemRepository,
  FURNITURE_ITEM_REPOSITORY,
  type PropertyFurnitureItem,
  type FurnitureAssessment,
  type FurnitureAssessmentWithRefs,
  type NewFurnitureItem,
} from './furniture-item.repository.interface';

export {
  ISignatureRequestRepository,
  SIGNATURE_REQUEST_REPOSITORY,
} from './signature-request.repository.interface';
