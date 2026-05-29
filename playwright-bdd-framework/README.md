# Playwright + Cucumber (TypeScript) Enterprise Framework

Production-ready BDD automation with layered architecture, environment management, API layer, fixtures, and CI reporting.

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the full layer diagram and responsibilities.

## Quick start

```bash
npm i
npm run pw:install
npm test
npm run report
```

## Environment execution

| Command | Environment file |
|---------|------------------|
| `npm test` | `.env` (local) |
| `npm run test:qa` | `.env.qa` |
| `npm run test:uat` | `.env.uat` |
| `npm run test:stage` | `.env.stage` |
| `npm run test:ci` | CI defaults |

Set `TEST_ENV` explicitly: `cross-env TEST_ENV=qa npm test`

## Parallel runs

```bash
npm run test:parallel
# or
cross-env CUCUMBER_PARALLEL=4 npm test
```

## Folder structure

```
src/
├── api/                 # API client, endpoints, models, payloads, assertions
├── config/              # ConfigManager, EnvironmentManager
├── core/
│   ├── browser/         # BrowserFactory, BrowserManager
│   ├── reporting/       # ArtifactPaths, ExecutionLogger
│   └── world/           # CustomWorld
├── facades/             # ActionFacade, AppFacade
├── fixtures/            # AuthFixture, UserFixture
├── pages/               # Page objects (use ActionFacade)
├── testdata/            # JSON + TestDataManager
├── utils/               # logger, retry
└── workflows/           # Business flows

tests/
├── features/
├── steps/               # Thin step definitions only
└── support/             # hooks, env bootstrap, world

artifacts/               # screenshots, traces, videos (generated)
reports/                 # cucumber JSON/HTML, execution logs (generated)
```

## Key rules

- **No business logic in step definitions**
- **Workflows** orchestrate pages for business intent
- **Pages** use `ActionFacade` for all interactions
- **Config** is centralized via `EnvironmentManager` + `ConfigManager`
