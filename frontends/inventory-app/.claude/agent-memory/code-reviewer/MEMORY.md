# Code Reviewer Memory — Inventory POC

## Project quick-ref
- Backend: `apps/inventory-service/src/` — DDD layers: domain / application / infrastructure / presentation
- Frontend: `frontends/inventory-app/src/` — features / shared / pages / core
- Shared kernel lib: `@inventory-poc/shared-kernel` (enums, VO primitives)
- DDD building blocks lib: `@inventory-poc/ddd-building-blocks` (Entity, EntityNotFoundException, etc.)

## Confirmed patterns
- Command files: one command class + one handler class + index.ts (re-export with `export type`)
- Interfaces (ports) live in `infrastructure/services/<service>/<service>.interface.ts`, NOT in domain — accepted for this project
- Tool executors in `infrastructure/services/llm-agent/tool-executors/` injected directly as NestJS Injectable classes (not via interface tokens) — accepted architecture for this project
- `EntityNotFoundException` → mapped to HTTP 404 by `DomainExceptionFilter`
- Frontend: `eslint-disable-line react-hooks/exhaustive-deps` on intentionally narrow `useEffect` deps is accepted project pattern (documented in AudioDescriptionDialog)
- `formatDuration` helper is duplicated in `GlobalAudioDialog` and `AudioDescriptionDialog` — known duplication, low priority to extract

## Confirmed patterns (continued)
- `FurnitureItemDto` has no `@ValidateIf` guard ensuring either `catalogItemId` OR `customLabel` is present — this is a known gap, items with neither field are silently stored
- `getRoomTypeFromName` in `FinalizeRoomHandler` strips accents + trailing numbers. Works for "Chambre 1"→CHAMBRE index 0. Edge case: "Chambre 10" would give roomIndex=9 (correct), but rooms without accent normalization stored differently in `property_furniture_items` would silently produce 0 matches
- `furnitureCandidates` are passed through `FinalizeRoomResult` → `FinalizeRoomResponseDto` but the DTO does NOT serialize them (field absent from `FinalizeRoomResponseDto`). Frontend receives them only if the controller spreads the raw result — currently the controller explicitly omits them in `finalizeRoom` mapping. This is a known gap: furniture candidates are produced but NEVER reach the frontend.
- `_furnitureCandidates` parameter in `handleApplyElements` in `RoomDetailPage` is unused (prefixed `_`) — furniture candidates from AI review are never persisted via API after user review
- `observedQuantity === -1` sentinel pattern in `FurnitureCandidatesReview` to signal exclusion is a non-idiomatic hack; `FurnitureCandidate` should carry an `included: boolean` field

## Recurring issues to watch
- `FileTypeValidator` missing on audio endpoint (ProcessAudio) — should validate audio MIME types like the photo endpoint does
- Prompt rule 4b uses "uniquement en mode global" as a hint but does NOT provide a strong negative instruction when roomId IS present; the existing rule at line 21 covers it but phrasing could be stronger
- `ProcessGlobalAudioHandler` does NOT propagate STT/agent errors — they bubble up as 500 (no fallback unlike `CreateRoomDescriptionHandler`)
- `useEffect` on `[recorder.audioBlob]` in `GlobalAudioDialog` (and `AudioDescriptionDialog`) is a known intentional pattern — deps suppression is accepted
- `@IsIn([..., null])` pattern in class-validator does NOT work for null: `null` in the array is inert; use `@IsOptional()` to allow null (M019 identified)
- `Partial<EnergyInfo>` in `UpdatePropertyInput` creates a contract mismatch: the backend expects all fields populated if energyInfo is sent; frontend sends a full EnergyInfo object in practice so no bug but the type is misleading (M019)
- shadcn `Select` with `value=""` shows placeholder but cannot be reset to empty once a value is chosen — use a sentinel value (e.g., `"_none"`) or a separate clear button (M019)
- `EnergyInfo`/`KeySet` interfaces in `domain/repositories/property.repository.interface.ts` should be in `domain/value-objects/` or a dedicated `domain/types/` — placing them in the repository interface file is not wrong for this POC but is noted as architectural smell
