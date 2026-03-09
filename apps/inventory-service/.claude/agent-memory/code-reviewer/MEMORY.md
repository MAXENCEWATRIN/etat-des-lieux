# Code Reviewer Memory - Inventory Service

## Project Architecture Confirmed
- DDD layers: domain/ → application/ → infrastructure/ → presentation/
- All infra service modules follow the Factory pattern (useFactory in @Global modules)
- Interfaces (ports) defined in infrastructure/services/*/interface.ts — this is the ESTABLISHED PATTERN for this project (not a violation)
- Application handlers import infra interfaces directly — this is accepted in this codebase (see get-attention-point-history, generate-inspection-pdf)

## Established Patterns
- Module factory pattern: ConfigService injected into useFactory, concrete service instantiated manually with `new`
- Tool executors: injectable NestJS services injected as concrete classes (not via Symbol tokens) into parent service — this is consistent with the rest of the codebase
- Symbol tokens for repository ports (INSPECTION_REPOSITORY, etc.) — always inject via @Inject(TOKEN)
- Aggregate `addRoom` throws ValidationException if duplicate room name (important for race condition analysis)

## Recurring Issues to Watch
- `response.choices[0]` without null guard — OpenAI API CAN return empty choices array (network errors, rate limits)
- `JSON.parse` without try/catch on LLM-returned arguments — LLM can return malformed JSON
- `args.field as SomeType` unsafe cast pattern — needs zod or explicit validation
- Interface defined in infrastructure/ imported directly by application/ layer — tolerated pattern here but architecturally impure
- RoomToolExecutor: race condition on addRoom (duplicate name) if LLM calls create_room for a room that already exists in the same iteration — addRoom throws synchronously, not caught gracefully

## Key Files
- `src/domain/aggregates/inventory-inspection.aggregate.ts` — addRoom throws ValidationException for duplicates
- `src/infrastructure/services/llm-agent/` — M016 LLM agent implementation
- `src/infrastructure/services/text-reformulation/text-reformulation.module.ts` — reference pattern for module factories

## Notes
- The `@Global()` decorator is applied to all infra modules — consistent pattern
- `MockLlmAgentService` doesn't inject tool executors — correct, it bypasses all tools
- `setPdfUrl()` on aggregate guards status (COMPLETED or SIGNED only) — handler can call it without prior status check
- `sql`IN (...)`` pattern used in 3 places (generate-pdf handler, get-elements-by-room, get-inspection-report) — Drizzle `inArray` would be cleaner but not a bug
- `domainEvents` published without `clearDomainEvents()` after save — consistent pattern across all handlers (not a M020-specific issue, pre-existing)
- `EnergyInfo` and `KeySet` interfaces defined in domain/repositories/property.repository.interface.ts and re-exported from domain/repositories/index.ts — correct DDD placement; pdf.interface.ts imports them from there (domain → infra direction is wrong but accepted in this codebase)
- `GeneratePdfDto` declared but never used in controller (generate-pdf endpoint has no @Body) — dead code
