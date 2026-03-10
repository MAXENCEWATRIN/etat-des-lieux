# Diagramme UML - Couche Domain (DDD)

```mermaid
classDiagram
    direction TB

    %% ===== DDD Building Blocks =====
    class AggregateRoot~T~ {
        <<abstract>>
        #id: T
        #domainEvents: DomainEvent[]
        +addDomainEvent(event)
        +clearEvents()
    }
    class Entity~T~ {
        <<abstract>>
        #id: T
    }
    class ValueObject {
        <<abstract>>
        +equals(other): boolean
    }
    class UUIDIdentifier {
        <<abstract>>
        +value: string
        +equals(other): boolean
    }

    %% ===== Identifiers =====
    class PropertyId {
        +static create(): PropertyId
        +static fromString(id): PropertyId
    }
    class InspectionId {
        +static create(): InspectionId
        +static fromString(id): InspectionId
    }
    class RoomId {
        +static create(): RoomId
        +static fromString(id): RoomId
    }
    class Photo360Id {
        +static create(): Photo360Id
        +static fromString(id): Photo360Id
    }
    class RoomDescriptionId {
        +static create(): RoomDescriptionId
        +static fromString(id): RoomDescriptionId
    }
    class ElementId {
        +static create(): ElementId
        +static fromString(id): ElementId
    }
    class SignatureRequestId {
        +static create(): SignatureRequestId
        +static fromString(id): SignatureRequestId
    }

    UUIDIdentifier <|-- PropertyId
    UUIDIdentifier <|-- InspectionId
    UUIDIdentifier <|-- RoomId
    UUIDIdentifier <|-- Photo360Id
    UUIDIdentifier <|-- RoomDescriptionId
    UUIDIdentifier <|-- ElementId
    UUIDIdentifier <|-- SignatureRequestId

    %% ===== Value Objects =====
    class PropertyAddress {
        +street: string
        +city: string
        +postalCode: string
        +country: string
        +static create(props): PropertyAddress
    }
    class Photo360Metadata {
        +storageUrl: string
        +thumbnailUrl: string?
        +capturedAt: Date
        +fileSize: number?
        +exifData: Record?
        +static create(props): Photo360Metadata
    }

    ValueObject <|-- PropertyAddress
    ValueObject <|-- Photo360Metadata

    %% ===== Enums =====
    class InspectionType {
        <<enumeration>>
        ENTRY
        EXIT
    }
    class InspectionStatus {
        <<enumeration>>
        IN_PROGRESS
        COMPLETED
        SIGNED
    }
    class RoomStatus {
        <<enumeration>>
        OPEN
        FINALIZED
        FROZEN
    }
    class ElementCondition {
        <<enumeration>>
        NEUF
        BON
        USAGE
        DEGRADE
    }

    %% ===== Aggregate Root =====
    class InventoryInspection {
        -propertyId: PropertyId
        -type: InspectionType
        -status: InspectionStatus
        -scheduledDate: Date?
        -agentId: string?
        -tenantFirstName: string?
        -tenantLastName: string?
        -tenantEmail: string?
        -pdfUrl: string?
        -signedPdfUrl: string?
        -globalSummary: string?
        -rooms: Map~string, Room~
        +addRoom(name, orderIndex): Room
        +addPhoto360(roomId, metadata): void
        +finalizeRoom(roomId, text): void
        +freezeRoom(roomId, enrichedText): void
        +cancelRoomFinalize(roomId): void
        +complete(summary): void
        +setPdfUrl(url): void
        +setSignedPdfUrl(url): void
        +static create(props): InventoryInspection
    }

    AggregateRoot <|-- InventoryInspection

    %% ===== Entities =====
    class Room {
        -name: string
        -orderIndex: number
        -status: RoomStatus
        -consolidationText: string?
        -enrichedConsolidationText: string?
        -photos360: Photo360Metadata[]
        +addPhoto(metadata): void
        +finalize(text): void
        +freeze(enrichedText): void
        +cancelFinalize(): void
        +static create(props): Room
    }

    class Element {
        -inspectionId: string
        -roomId: string
        -natureId: string
        -typeId: string
        -condition: ElementCondition
        -description: string
        -photoUrls: string[]
        +updateCondition(condition, description): void
        +addPhoto(url): void
        +static create(props): Element
    }

    class RoomDescription {
        -inspectionId: string
        -roomId: string
        -roomName: string
        -rawTranscription: string
        -improvedTranscription: string?
        -orderIndex: number
        -audioDurationSeconds: number?
        +updateImprovedTranscription(text): void
        +static create(props): RoomDescription
    }

    class SignatureRequest {
        -inspectionId: string
        -status: SignatureRequestStatus
        -mode: SignatureMode
        -documentSha256: string
        -pdfStorageKey: string
        -signedPdfStorageKey: string?
        -agentProof: SignatureProof?
        -signers: SignerInfo[]
        -expiresAt: Date
        +recordAgentSignature(proof): void
        +recordTenantSignature(email, proof): void
        +cancel(reason): void
        +isExpired(): boolean
        +static create(props): SignatureRequest
    }

    Entity <|-- Room
    Entity <|-- Element
    Entity <|-- RoomDescription
    Entity <|-- SignatureRequest

    %% ===== Relationships =====
    InventoryInspection "1" *-- "0..*" Room : contains
    Room "1" *-- "0..*" Photo360Metadata : has
    InventoryInspection "1" -- "0..*" RoomDescription : describes
    InventoryInspection "1" -- "0..*" Element : inspects
    InventoryInspection "1" -- "0..*" SignatureRequest : signs

    %% ===== Domain Events =====
    class InspectionCreatedEvent {
        +inspectionId: string
        +propertyId: string
        +type: InspectionType
    }
    class InspectionCompletedEvent {
        +inspectionId: string
    }
    class RoomAddedEvent {
        +inspectionId: string
        +roomId: string
        +roomName: string
    }
    class RoomFinalizedEvent {
        +inspectionId: string
        +roomId: string
    }
    class RoomFrozenEvent {
        +inspectionId: string
        +roomId: string
    }
    class SignatureRequestedEvent {
        +inspectionId: string
        +requestId: string
    }
    class SignatureCompletedEvent {
        +inspectionId: string
        +requestId: string
    }

    InventoryInspection ..> InspectionCreatedEvent : emits
    InventoryInspection ..> InspectionCompletedEvent : emits
    InventoryInspection ..> RoomAddedEvent : emits
    InventoryInspection ..> RoomFinalizedEvent : emits
    InventoryInspection ..> RoomFrozenEvent : emits
    SignatureRequest ..> SignatureRequestedEvent : emits
    SignatureRequest ..> SignatureCompletedEvent : emits

    %% ===== Domain Exceptions =====
    class InspectionNotFoundException
    class PropertyNotFoundException
    class InvalidInspectionStateException
    class ElementNotFoundException
    class RoomDescriptionNotFoundException
```
