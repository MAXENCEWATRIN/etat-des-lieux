# MCD - Base de Donnees PostgreSQL

```mermaid
erDiagram
    %% ===== CORE =====

    properties {
        uuid id PK
        varchar address_street
        varchar address_city
        varchar address_postal_code
        varchar address_country
        varchar property_type
        integer surface_m2
        uuid owner_id
        jsonb room_configs
        varchar floor
        varchar apartment_number
        varchar digicode
        varchar building_number
        varchar owner_name
        jsonb energy_info
        jsonb key_sets
        boolean is_furnished
        timestamp created_at
        timestamp updated_at
    }

    inspections {
        uuid id PK
        uuid property_id FK
        varchar type "ENTRY | EXIT"
        varchar status "IN_PROGRESS | COMPLETED | SIGNED"
        date scheduled_date
        uuid agent_id
        uuid tenant_id
        varchar tenant_first_name
        varchar tenant_last_name
        varchar tenant_email
        text pdf_url
        text signed_pdf_url
        text global_summary
        timestamp created_at
        timestamp updated_at
    }

    rooms {
        uuid id PK
        uuid inspection_id FK
        varchar name
        integer order_index
        varchar status "OPEN | FINALIZED | FROZEN"
        text consolidation_text
        text enriched_consolidation_text
        timestamp created_at
    }

    photos360 {
        uuid id PK
        uuid room_id FK
        text storage_url
        text thumbnail_url
        timestamp captured_at
        bigint file_size
        jsonb exif_data
        timestamp created_at
    }

    %% ===== DESCRIPTIONS AUDIO =====

    room_descriptions {
        uuid id PK
        uuid inspection_id FK
        uuid room_id FK
        varchar room_name
        text raw_transcription
        text improved_transcription
        integer order_index
        integer audio_duration_seconds
        timestamp created_at
        timestamp updated_at
    }

    %% ===== ELEMENTS (structurels) =====

    element_natures {
        uuid id PK
        varchar code UK "SOL, MUR, PLAFOND..."
        varchar label
        integer display_order
        timestamp created_at
    }

    element_types {
        uuid id PK
        uuid nature_id FK
        varchar code "CARRELAGE, PARQUET..."
        varchar label
        integer display_order
        timestamp created_at
    }

    elements {
        uuid id PK
        uuid inspection_id FK
        uuid room_id FK
        uuid nature_id FK
        uuid type_id FK
        varchar condition "NEUF | BON | USAGE | DEGRADE"
        text description
        timestamp created_at
        timestamp updated_at
    }

    element_photos {
        uuid id PK
        uuid element_id FK
        text storage_url
        text thumbnail_url
        bigint file_size
        timestamp created_at
    }

    %% ===== MOBILIER =====

    furniture_categories {
        uuid id PK
        varchar code UK "MEUBLES, VAISSELLE..."
        varchar label
        integer display_order
        timestamp created_at
    }

    furniture_catalog_items {
        uuid id PK
        uuid category_id FK
        varchar code "LIT, TABLE, FOURCHETTE..."
        varchar label
        integer display_order
        timestamp created_at
    }

    property_furniture_items {
        uuid id PK
        uuid property_id FK
        varchar room_type
        integer room_index
        uuid catalog_item_id FK "nullable"
        varchar custom_label "nullable"
        integer expected_quantity
        timestamp created_at
        timestamp updated_at
    }

    furniture_assessments {
        uuid id PK
        uuid furniture_item_id FK
        uuid inspection_id FK
        uuid room_id FK
        integer observed_quantity
        varchar condition "BON | USAGE | DEGRADE | ABSENT..."
        text comment
        timestamp created_at
        timestamp updated_at
    }

    %% ===== SIGNATURE =====

    signature_requests {
        uuid id PK
        uuid inspection_id FK
        varchar status "PENDING_AGENT | AGENT_SIGNED..."
        varchar mode "REMOTE | IN_PERSON"
        varchar document_sha256
        text pdf_storage_key
        text signed_pdf_storage_key
        jsonb agent_proof
        jsonb signers
        timestamp expires_at
        timestamp completed_at
        timestamp cancelled_at
        text cancellation_reason
        timestamp created_at
        timestamp updated_at
    }

    %% ===== RELATIONS =====

    properties ||--o{ inspections : "a des"
    properties ||--o{ property_furniture_items : "possede"

    inspections ||--o{ rooms : "contient"
    inspections ||--o{ room_descriptions : "decrit"
    inspections ||--o{ elements : "evalue"
    inspections ||--o{ signature_requests : "signe"
    inspections ||--o{ furniture_assessments : "constate"

    rooms ||--o{ photos360 : "photographie"
    rooms ||--o{ room_descriptions : "decrit"
    rooms ||--o{ elements : "contient"
    rooms ||--o{ furniture_assessments : "constate"

    element_natures ||--o{ element_types : "categorise"
    element_natures ||--o{ elements : "nature de"
    element_types ||--o{ elements : "type de"
    elements ||--o{ element_photos : "illustre"

    furniture_categories ||--o{ furniture_catalog_items : "catalogue"
    furniture_catalog_items ||--o{ property_furniture_items : "reference"
    property_furniture_items ||--o{ furniture_assessments : "evalue"
```
