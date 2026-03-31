# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + Tailwind CSS + React Query

## Project: Escola Paraná

A civic school evaluation platform for schools in the state of Paraná, Brazil. Allows students, parents, teachers, and institutions to:
- Search and view school profiles
- Rate and review schools
- Report day-to-day problems

**Color scheme:** White background, Royal Blue (#4169E1) text/primary, Green (#009C3B) accent

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── escola-parana/      # React + Vite frontend (main web app at /)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts (single workspace package)
├── pnpm-workspace.yaml     # pnpm workspace (artifacts/*, lib/*, lib/integrations/*, scripts)
├── tsconfig.base.json      # Shared TS options (composite, bundler resolution, es2022)
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## Database Schema

- **users** — id, name, email, password (hashed), role (aluno/responsavel/professor/instituicao), createdAt
- **schools** — id, name, city, address, type, averageRating, reviewCount, reportCount
- **reviews** — id, schoolId, userId, rating, comment, createdAt
- **reports** — id, schoolId, userId, title, description, category, status (aberto/em_analise/resolvido), createdAt

## API Routes

All routes are under `/api`:

- `GET /api/healthz` — health check
- `POST /api/auth/register` — register (name, email, password, role)
- `POST /api/auth/login` — login
- `POST /api/auth/logout` — logout
- `GET /api/auth/me` — current user
- `GET /api/schools` — list/search schools (?search=, ?city=)
- `GET /api/schools/:id` — school detail
- `GET /api/schools/:id/reviews` — school reviews
- `GET /api/schools/:id/stats` — school statistics
- `POST /api/reviews` — create review (auth required)
- `GET /api/reports` — list reports (?schoolId=)
- `POST /api/reports` — create report (auth required)
- `GET /api/summary` — platform stats + top schools + recent activity

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API client hooks and Zod schemas

## Session Management

The API uses `express-session` for authentication. Sessions are stored in memory (development). The `SESSION_SECRET` environment variable is used for session signing.

## Running in Development

- Frontend: `pnpm --filter @workspace/escola-parana run dev`
- API: `pnpm --filter @workspace/api-server run dev`
- DB push: `pnpm --filter @workspace/db run push`
