# Claude Code - Règles de Développement & Standards

## 🎯 Objectif de ce Document

Ce fichier définit les standards, patterns et contraintes à respecter absolument lors du développement du POC. **Lis ce document en entier avant toute génération de code.**

---

## 📐 Principes Architecturaux Fondamentaux

### Domain-Driven Design (DDD)

**Règles strictes :**

1. **Isolation du Domain Layer**
   - ❌ Aucune dépendance externe (NestJS, Drizzle, HTTP, etc.)
   - ✅ Uniquement TypeScript pur + imports internes au domain
   - ✅ Toute la logique métier DOIT être dans le domain
   - Test mental : "Si je change d'ORM ou de framework, le domain reste identique"

2. **Aggregates = Gardiens de la cohérence**
   - Un Aggregate Root expose des méthodes métier, jamais de setters
   - Exemple : `inspection.reviewPoint(...)` ✅ vs `point.setStatus(...)` ❌
   - Les entités enfants ne sont modifiables QUE via l'Aggregate Root
   - Toujours valider les invariants métier dans l'Aggregate

3. **Value Objects = Immutables**
   - Tous les Value Objects sont readonly et frozen
   - Égalité par valeur, pas par référence
   - Validation dans le constructeur, pas après création
   - Exemple : `new PropertyAddress(...)` lance une exception si invalide

4. **Domain Events = Communication asynchrone**
   - Chaque mutation importante génère un Domain Event
   - Les events sont collectés dans l'Aggregate (`domainEvents[]`)
   - Publiés après persistence (pattern Unit of Work)
   - Nommage : passé (`InspectionCreatedEvent`, pas `CreateInspectionEvent`)

**Structure stricte du Domain Layer :**
```
domain/
├── aggregates/
│   └── inventory-inspection.aggregate.ts    # InventoryInspection (root)
├── entities/
│   ├── attention-point.entity.ts            # AttentionPoint
│   └── room.entity.ts                        # Room
├── value-objects/
│   ├── property-address.vo.ts
│   ├── photo-360-metadata.vo.ts
│   ├── voice-note.vo.ts
│   └── point-status.vo.ts
├── events/
│   ├── inspection-created.event.ts
│   ├── point-reviewed.event.ts
│   └── inspection-completed.event.ts
├── exceptions/
│   ├── inspection-not-found.exception.ts
│   └── invalid-inspection-state.exception.ts
└── repositories/                             # INTERFACES SEULEMENT
    └── inspection.repository.interface.ts
```

---

### SOLID Principles

**S - Single Responsibility**
- Un fichier = une classe = une responsabilité
- Les Command Handlers orchestrent, ne contiennent PAS de logique métier
- Exemple : `ReviewAttentionPointHandler` appelle des services, pas de `if/else` métier

**O - Open/Closed**
- Utilise des interfaces pour extension sans modification
- `ISpeechToTextService` permet d'ajouter des providers sans toucher au code existant

**L - Liskov Substitution**
- `MockSpeechToTextService` et `WhisperSpeechToTextService` sont interchangeables
- Aucun code client ne doit savoir quelle implémentation est utilisée

**I - Interface Segregation**
- Préfère plusieurs petites interfaces spécialisées
- Exemple : `IInspectionReadRepository` vs `IInspectionWriteRepository` (CQRS)

**D - Dependency Inversion**
- **TOUJOURS** dépendre d'abstractions (interfaces), jamais de concrétions
- Les repositories sont injectés via interfaces
- Factory Pattern pour `ISpeechToTextService`

---

## 🏗️ Standards par Layer

### 1. Domain Layer

**Naming Conventions :**
```typescript
// Aggregates
export class InventoryInspection extends AggregateRoot { }

// Entities
export class AttentionPoint extends Entity<AttentionPointId> { }

// Value Objects
export class PropertyAddress extends ValueObject { }

// Events
export class InspectionCreatedEvent extends DomainEvent { }
```

**Règles de code :**
- Constructeurs `private`, utilise des `static create()` factories
- Validation exhaustive dans les constructeurs/factories
- Pas de `any`, `unknown` acceptable si vraiment nécessaire
- Tous les champs importants en `readonly`
- Méthodes publiques = intentions métier claires

**Exemple de code attendu :**
```typescript
export class InventoryInspection extends AggregateRoot {
  private constructor(
    public readonly id: InspectionId,
    public readonly propertyId: PropertyId,
    private _status: InspectionStatus,
    private _rooms: Room[]
  ) {
    super();
  }

  static create(propertyId: PropertyId, type: InspectionType): InventoryInspection {
    const inspection = new InventoryInspection(
      InspectionId.generate(),
      propertyId,
      InspectionStatus.DRAFT,
      []
    );
    
    inspection.addDomainEvent(new InspectionCreatedEvent(inspection.id));
    return inspection;
  }

  // ✅ Méthode métier claire
  complete(): void {
    if (this._rooms.length === 0) {
      throw new InspectionValidationException('Cannot complete without rooms');
    }
    this._status = InspectionStatus.COMPLETED;
    this.addDomainEvent(new InspectionCompletedEvent(this.id));
  }

  // ✅ Getter immutable
  get rooms(): readonly Room[] {
    return this._rooms;
  }
}
```

---

### 2. Application Layer (CQRS)

**Structure :**
```
application/
├── commands/
│   ├── create-inspection/
│   │   ├── create-inspection.command.ts
│   │   └── create-inspection.handler.ts
│   └── review-attention-point/
│       ├── review-attention-point.command.ts
│       └── review-attention-point.handler.ts
├── queries/
│   ├── get-inspection-with-history/
│   │   ├── get-inspection-with-history.query.ts
│   │   └── get-inspection-with-history.handler.ts
│   └── dtos/
│       └── inspection-with-history.dto.ts
└── services/
    └── domain-event-publisher.service.ts
```

**Règles Commands :**
- Un Command = une intention utilisateur
- Commands sont des POJOs (Plain Old JavaScript Objects)
- Immutables (readonly properties)
- Nommage : verbe à l'impératif (`CreateInspection`, pas `InspectionCreation`)

**Règles Handlers :**
- Un Handler = un seul Command/Query
- Responsabilités strictes :
  1. Récupérer les données (via repositories)
  2. Appeler la logique métier (domain)
  3. Persister (via repositories)
  4. Publier events
- **AUCUNE** logique métier dans les handlers (pas de `if/else` business)
- Gestion d'erreurs explicite avec exceptions typées

**Exemple de Handler attendu :**
```typescript
@CommandHandler(ReviewAttentionPointCommand)
export class ReviewAttentionPointHandler 
  implements ICommandHandler<ReviewAttentionPointCommand> {
  
  constructor(
    private readonly inspectionRepo: IInspectionRepository,
    private readonly speechToText: ISpeechToTextService,
    private readonly eventBus: IEventBus
  ) {}

  async execute(command: ReviewAttentionPointCommand): Promise<void> {
    // 1. Récupération
    const inspection = await this.inspectionRepo.findById(
      new InspectionId(command.inspectionId)
    );
    
    if (!inspection) {
      throw new InspectionNotFoundException(command.inspectionId);
    }

    // 2. Traitement externe
    const transcription = await this.speechToText.transcribe(
      command.audioBuffer ?? command.textInput
    );

    const voiceNote = new VoiceNote(transcription, transcription, 0);
    const photos = command.photos360Urls.map(url => 
      new Photo360Metadata(url, `${url}/thumb`, new Date(), 0)
    );

    // 3. Logique métier (dans le domain !)
    inspection.reviewAttentionPoint(
      new AttentionPointId(command.pointId),
      voiceNote,
      command.newStatus,
      photos
    );

    // 4. Persistence
    await this.inspectionRepo.save(inspection);

    // 5. Publication events
    inspection.domainEvents.forEach(event => this.eventBus.publish(event));
  }
}
```

---

### 3. Infrastructure Layer

**Règles Repositories :**
- Implémentent les interfaces définies dans le domain
- Gèrent le mapping domain ↔ persistence
- Un mapper dédié pour chaque aggregate
- Utilise Drizzle ORM sans le laisser "fuiter" dans le domain

**Structure Repository :**
```typescript
// domain/repositories/inspection.repository.interface.ts
export interface IInspectionRepository {
  findById(id: InspectionId): Promise<InventoryInspection | null>;
  save(inspection: InventoryInspection): Promise<void>;
  findByPropertyId(propertyId: PropertyId): Promise<InventoryInspection[]>;
}

// infrastructure/persistence/drizzle/inspection.repository.ts
@Injectable()
export class DrizzleInspectionRepository implements IInspectionRepository {
  constructor(
    private readonly db: DrizzleDB,
    private readonly mapper: InspectionMapper
  ) {}

  async findById(id: InspectionId): Promise<InventoryInspection | null> {
    const row = await this.db
      .select()
      .from(inspections)
      .where(eq(inspections.id, id.value))
      .limit(1);

    return row[0] ? this.mapper.toDomain(row[0]) : null;
  }

  async save(inspection: InventoryInspection): Promise<void> {
    const persistenceModel = this.mapper.toPersistence(inspection);
    
    await this.db.transaction(async (tx) => {
      // Upsert inspection
      await tx.insert(inspections)
        .values(persistenceModel)
        .onConflictDoUpdate({ target: inspections.id, set: persistenceModel });
      
      // Cascade operations pour entities enfants si nécessaire
    });
  }
}
```

**Règles Services Externes :**
- Toujours interface d'abord, implémentation après
- Factory pattern pour injection conditionnelle
- Isolation complète (changeable sans impact)

---

### 4. Presentation Layer (Controllers)

**Standards REST :**
- Routes RESTful standard
- Statuts HTTP corrects (201 Created, 204 No Content, etc.)
- DTOs pour validation entrée/sortie
- Swagger decorators complets

**Structure Controller :**
```typescript
@Controller('inspections')
@ApiTags('Inventory Inspections')
export class InspectionsController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiCreatedResponse({ type: CreateInspectionResponseDto })
  async create(@Body() dto: CreateInspectionDto): Promise<CreateInspectionResponseDto> {
    const command = new CreateInspectionCommand(dto.propertyId, dto.type);
    const inspectionId = await this.commandBus.execute(command);
    return { inspectionId };
  }

  @Get(':id')
  @ApiOkResponse({ type: InspectionWithHistoryDto })
  @ApiNotFoundResponse({ description: 'Inspection not found' })
  async getById(@Param('id') id: string): Promise<InspectionWithHistoryDto> {
    const query = new GetInspectionWithHistoryQuery(id);
    return await this.queryBus.execute(query);
  }
}
```

**Validation DTOs :**
```typescript
export class CreateInspectionDto {
  @ApiProperty()
  @IsUUID()
  propertyId: string;

  @ApiProperty({ enum: InspectionType })
  @IsEnum(InspectionType)
  type: InspectionType;

  @ApiProperty()
  @IsDateString()
  scheduledDate: string;
}
```

---

## 🎨 Frontend Standards

### Architecture Feature-Based

**Organisation stricte :**
```
src/
├── features/
│   ├── inspections/
│   │   ├── components/          # Composants spécifiques feature
│   │   ├── hooks/               # Hooks métier
│   │   ├── api/                 # Appels API
│   │   ├── types/               # Types TypeScript
│   │   └── index.ts             # Public API
│   └── point-review/
│       └── [même structure]
├── shared/
│   ├── components/ui/           # shadcn/ui components
│   ├── hooks/                   # Hooks génériques (useAuth, etc.)
│   ├── utils/                   # Helpers
│   └── types/                   # Types partagés
└── core/
    ├── api/client.ts            # Axios instance
    ├── router/routes.tsx
    └── providers/
```

**Règles React :**
- Composants fonctionnels uniquement
- Hooks personnalisés pour logique réutilisable
- Props typées avec TypeScript (pas de `any`)
- Déstructuration des props dans la signature

**Exemple composant attendu :**
```typescript
interface PointCardProps {
  point: AttentionPointDTO;
  onReview: (status: PointStatus) => void;
}

export function PointCard({ point, onReview }: PointCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{point.roomName}</CardTitle>
        <Badge variant={getStatusVariant(point.currentStatus)}>
          {point.currentStatus}
        </Badge>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-600">{point.currentDescription}</p>
        {/* ... */}
      </CardContent>
    </Card>
  );
}
```

**TanStack Query Patterns :**
```typescript
// hooks/useInspection.ts
export function useInspection(id: string) {
  return useQuery({
    queryKey: ['inspection', id],
    queryFn: () => inspectionsApi.getById(id),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useReviewPoint() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: ReviewPointPayload) => 
      inspectionsApi.reviewPoint(data),
    onSuccess: (_, variables) => {
      // Invalidate cache
      queryClient.invalidateQueries({ 
        queryKey: ['inspection', variables.inspectionId] 
      });
    },
  });
}
```

---

## 🔧 Standards Techniques

### TypeScript

**Configuration stricte (tsconfig.json) :**
```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true
  }
}
```

**Règles :**
- Jamais de `any`, utilise `unknown` si type réellement inconnu
- Préfère `interface` pour les objets, `type` pour les unions/intersections
- Enums pour valeurs fermées (`enum PointStatus`)
- Toujours typer les retours de fonctions explicitement

---

### Drizzle ORM

**Schema Style :**
```typescript
import { pgTable, uuid, varchar, timestamp } from 'drizzle-orm/pg-core';

export const inspections = pgTable('inspections', {
  id: uuid('id').primaryKey().defaultRandom(),
  propertyId: uuid('property_id').notNull().references(() => properties.id),
  type: varchar('type', { length: 20 }).notNull(),
  status: varchar('status', { length: 20 }).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});
```

**Requêtes :**
- Utilise le query builder Drizzle, pas de raw SQL sauf exception
- Toujours gérer les relations avec `.with()` ou joins explicites
- Transactions pour opérations multi-tables

---

### Gestion d'Erreurs

**Backend :**
- Exceptions métier héritent de `DomainException`
- Exceptions techniques héritent de `HttpException` (NestJS)
- Global exception filter pour formater les réponses
- Logs structurés (Winston) avec niveaux appropriés

**Frontend :**
- Error boundaries React pour crashes
- Toast notifications pour erreurs utilisateur
- Logging console en dev, service externe en prod (optionnel)

---

## 📝 Conventions de Nommage

### Fichiers
- kebab-case : `inventory-inspection.aggregate.ts`
- Suffixes explicites : `.entity.ts`, `.vo.ts`, `.dto.ts`, `.service.ts`

### Classes/Interfaces
- PascalCase : `InventoryInspection`, `IInspectionRepository`
- Interfaces commencent par `I` (optionnel mais recommandé ici)
- Abstraites commencent par `Abstract` si applicable

### Variables/Fonctions
- camelCase : `inspectionId`, `createInspection()`
- Constantes en UPPER_SNAKE_CASE : `MAX_FILE_SIZE`

### React
- Composants en PascalCase : `PointCard.tsx`
- Hooks en camelCase commençant par `use` : `useInspection.ts`

---

## 🚫 Anti-Patterns à Éviter Absolument

### ❌ Logique métier hors du domain
```typescript
// MAUVAIS - Logique dans le handler
if (point.status === 'OPEN' && newStatus === 'CLOSED') {
  point.closedAt = new Date();
}

// BON - Logique dans l'entity
point.close(); // La méthode close() gère la logique
```

### ❌ Dépendances circulaires
```typescript
// MAUVAIS
// domain/entities/room.ts
import { InventoryInspection } from '../aggregates/inventory-inspection';

// BON - Navigation unidirectionnelle
// L'aggregate connaît les entities, pas l'inverse
```

### ❌ Anemic Domain Model
```typescript
// MAUVAIS - Entité anémique
class AttentionPoint {
  public status: string;
  public description: string;
}
// Manipulation externe : point.status = 'CLOSED';

// BON - Rich domain model
class AttentionPoint {
  private _status: PointStatus;
  
  close(): void {
    if (this._status === PointStatus.CLOSED) {
      throw new InvalidOperationException('Already closed');
    }
    this._status = PointStatus.CLOSED;
  }
}
```

### ❌ Repositories qui retournent des DTOs
```typescript
// MAUVAIS
interface IInspectionRepository {
  findById(id: string): Promise<InspectionDto>;
}

// BON
interface IInspectionRepository {
  findById(id: InspectionId): Promise<InventoryInspection | null>;
}
```

---

## 🎯 Checklist Avant Chaque Commit

/!\ : La règle de base, c'est de ne pas push sans mention explicite. 
Les commits doivent rester en local. 
Amend avec le même message est utilisé entre deux commits travaillant sur la même phase de développement. 
SI nouvelle phase, alors nouveau commit.

- [ ] TypeScript compile sans erreur (`npm run build`)
- [ ] Pas de `any` ou `@ts-ignore` (sauf justification)
- [ ] Domain layer isolé (aucun import NestJS/Drizzle)
- [ ] Interfaces utilisées pour injection de dépendances
- [ ] Validation des inputs (DTOs, Value Objects)
- [ ] Gestion d'erreurs appropriée
- [ ] Nommage clair et cohérent
- [ ] Pas de code dupliqué (DRY)
- [ ] ESLint/Prettier passent

---

## 📚 Ordre de Développement Recommandé

1. **Domain Layer** (indépendant, testable mentalement)
2. **Application Layer** (use cases clairs)
3. **Infrastructure** (implémentations concrètes)
4. **Presentation** (controllers/frontend)

**Jamais l'inverse !** Ne commence pas par les controllers.

---

## 💬 Langage de Communication avec Claude Code

**Quand tu donnes une instruction, structure-la ainsi :**

```
CONTEXTE : [Où on en est dans le projet]
OBJECTIF : [Ce qu'on veut accomplir]
CONTRAINTES : [Rappels des règles de ce fichier à respecter]
LIVRABLES : [Fichiers attendus]
```

**Exemple :**
```
CONTEXTE : Le domain layer est terminé, on passe à l'application layer.

OBJECTIF : Implémenter CreateInspectionCommand et son handler.

CONTRAINTES :
- Respecter CQRS : Command = POJO, Handler = orchestration pure
- Pas de logique métier dans le handler
- Injecter IInspectionRepository (interface, pas implémentation)
- Publier InspectionCreatedEvent via EventBus

LIVRABLES :
- application/commands/create-inspection/create-inspection.command.ts
- application/commands/create-inspection/create-inspection.handler.ts
```

---