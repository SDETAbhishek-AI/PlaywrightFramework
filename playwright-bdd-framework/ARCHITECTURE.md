# Enterprise Architecture

## Layered flow

```
Feature Files (.feature)
        ↓
Step Definitions (tests/steps)     ← thin bindings only
        ↓
Fixtures (src/fixtures)            ← reusable setup & shared state
        ↓
Workflow Layer (src/workflows)     ← business flows & orchestration
        ↓
Page Layer (src/pages)             ← page-specific interactions
        ↓
Action Facade (src/facades/ActionFacade) ← Playwright primitives
        ↓
Playwright Engine
```

**AppFacade** (`src/facades/AppFacade.ts`) remains an optional aggregator for steps that prefer a single entrypoint to workflows.

## Responsibilities

| Layer | Responsibility | Must NOT contain |
|-------|----------------|------------------|
| Steps | Map Gherkin → fixture/workflow calls | Business rules, locators |
| Fixtures | Auth/user setup, shared state | UI selectors |
| Workflows | Multi-page business intent | Raw Playwright calls |
| Pages | Locators + page actions | Cross-page journeys |
| ActionFacade | Clicks, fills, waits, retries | Business rules |
| Config | Env, URLs, credentials | Test logic |

## Configuration

- `EnvironmentManager` loads `.env`, `.env.qa`, `.env.uat`, or `.env.stage` based on `TEST_ENV`.
- `ConfigManager` exposes typed runtime config (URLs, browser, credentials, timeouts).

```bash
npm run test:qa
npm run test:uat
npm run test:stage
```

## Test data

- JSON under `src/testdata/`
- `TestDataManager` provides typed accessors (`getUser`, `getProduct`)

## API layer

- `ApiClient` wraps Playwright `APIRequestContext` (GET/POST/PUT/DELETE)
- Supporting folders: `endpoints`, `models`, `payloads`, `assertions`

## Reporting & artifacts

| Output | Location |
|--------|----------|
| Cucumber JSON/HTML | `reports/cucumber`, `reports/cucumber-html` |
| Execution logs | `reports/logs` |
| Session metadata | `reports/metadata` |
| Screenshots | `artifacts/screenshots` |
| Traces | `artifacts/traces` |
| Videos | `artifacts/videos` |
| Action failure shots | `artifacts/action-failures` |
| Diagnostics (console/page/network) | `artifacts/diagnostics` |

## Observability

`BrowserManager` attaches `SessionDiagnostics` to capture console errors, uncaught page errors, and HTTP 4xx/5xx responses. Reports are flushed per scenario to `artifacts/diagnostics/`.

`BrowserManager.buildContextOptions()` is isolated for a future `ContextFactory` extraction.

## SOLID alignment

- **SRP**: Each layer has one reason to change.
- **OCP**: New flows = new workflow + pages; steps stay thin.
- **DIP**: Pages depend on `ActionFacade`, not raw retry/wait logic.
