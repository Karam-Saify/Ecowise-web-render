# Ecowise — System Architecture

This document describes the full technical architecture of the Ecowise platform: service responsibilities, communication patterns, authentication model, database schema design, ML pipeline, and deployment topology.

---

## 1. System Overview

Ecowise is composed of three independently deployable services that each own a distinct layer of the stack.

```
┌─────────────────────────────────────────────────────────────────┐
│                        Browser (React)                          │
│   Vite + TypeScript · React Router v6 · Zustand · React Query   │
└──────────────────────────┬──────────────────────────────────────┘
                           │  HTTPS  VITE_API_URL
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Go API Server  :8080                          │
│   chi router · JWT middleware · Role enforcement                 │
│   Domain services: user, issue, project, intelligence, outbox   │
└──────────┬────────────────────────────┬────────────────────────┘
           │  SQL / pgx                 │  HTTP  INTELLIGENCE_API_URL
           ▼                            ▼
┌──────────────────────┐   ┌────────────────────────────────────┐
│   PostgreSQL          │   │   Python Intelligence  :8000       │
│   ecowise schema      │   │   FastAPI · scikit-learn           │
│   sqlc generated      │   │   LightGBM · sentence-transformers │
│   outbox events       │   │   pgvector · ML pipelines          │
└──────────────────────┘   └────────────────────────────────────┘
```

**Key design decisions:**

- The frontend calls only the Go API. It has no direct connection to Python or PostgreSQL.
- The Go API proxies all intelligence requests to Python, so auth is always enforced before ML data is returned.
- Python is stateless with respect to the business database. It reads from its own ML feature stores and vector indices.
- PostgreSQL is the single source of truth for all user, issue, proposal, and project state.

---

## 2. Service Responsibilities

### 2.1 Go API Server (`Ecowise/`)

Owns business logic, persistence, and authentication.

| Responsibility | Detail |
|---|---|
| Authentication | JWT issue and validation; `RequireJWT` middleware on all non-public paths |
| Authorization | Role-based access: `GOVERNMENT`, `ORGANIZATION`, `INDIVIDUAL`, `ADMIN` |
| Issue marketplace | CRUD for government issues and organization proposals |
| Engagement | Upvotes and contributor interest on proposals |
| Acceptance | Government accepts a proposal; triggers project creation and outbox event |
| Projects | Project CRUD; links to accepted proposal via `issue_solution.project_id` |
| Intelligence proxy | Forwards readiness/matching requests to Python after auth check |
| Outbox | Transactional outbox for async downstream processing |
| Orchestration worker | Polls outbox events and dispatches ML inference jobs |

Routes are registered in `api/routes/routes.go`. Every handler follows the pattern:

```
Handler struct { Service IDomainService }
  └── Validate(ctx, req) *ServerError    // input validation
  └── Serve(ctx, req) (Response, *ServerError)  // business logic
```

### 2.2 Python Intelligence Service (`backend/`)

Owns ML models, vector search, and scoring.

| Responsibility | Detail |
|---|---|
| Project catalog | Exposes the ML project dataset for the intelligence UI |
| Readiness scoring | Multi-factor score with sub-scores, risk flags, and improvement plan |
| Investor matching | Scored + ranked investor matches with factor contributions |
| Grant retrieval | Semantic vector search over sustainability grant catalogue |
| Contributor matching | Volunteer/skill matching for active projects |
| Analytics | Platform-wide aggregates: SDG alignment, sector distribution, match rates |
| ML job worker | Background loop processing `ml_inference_job` records from Go's outbox |

The service loads ML artefacts (embeddings, feature pipelines, trained models) at startup via `lifespan`. No database writes to PostgreSQL at request time; it reads only from feature stores and vector files.

### 2.3 React Frontend (`Ecowise-web/frontend/`)

Owns UI, session management, and role-aware routing.

| Responsibility | Detail |
|---|---|
| Session | JWT stored in `sessionStorage`; clears on tab close |
| Role routing | `ProtectedRoute` + `useAuth` redirect unauthenticated users to `/login` |
| Preview mode | Fake session (no real JWT) for demo walkthroughs without a live backend |
| API client | Typed fetch wrappers in `src/api/`; 401 responses auto-clear session |
| Page inventory | 40+ pages covering all three role journeys plus admin, analytics, intelligence |

---

## 3. Authentication and Authorization Flow

```
Client                       Go API                        Database
  │                             │                              │
  │  POST /api/v1/auth/login    │                              │
  │ ──────────────────────────▶ │                              │
  │                             │  SELECT platform_user        │
  │                             │ ────────────────────────────▶│
  │                             │◀─────────────────────────────│
  │                             │  verify bcrypt hash          │
  │  { token, expires_at,       │  sign JWT with user_id,      │
  │    user_id, user_type_id,   │  user_type_id, roles[]       │
  │    roles }                  │                              │
  │◀─────────────────────────── │                              │
  │                             │                              │
  │  GET /api/v1/projects       │                              │
  │  Authorization: Bearer ...  │                              │
  │ ──────────────────────────▶ │                              │
  │                             │  RequireJWT middleware        │
  │                             │  ValidateToken()             │
  │                             │  inject userID, roles → ctx  │
  │                             │                              │
  │                             │  RegisterGETRequireRole      │
  │                             │  checks HasRole(ctx, "GOVT") │
  │                             │  → 403 if missing role       │
  │                             │                              │
  │  200 { projects: [...] }    │                              │
  │◀─────────────────────────── │                              │
```

**Public paths** (no JWT required):
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/register/individual`
- `POST /api/v1/auth/register/organization`
- `POST /api/v1/auth/register/government`
- `GET /health`

All other paths require a valid Bearer token. Role-restricted paths additionally require the correct role claim in the JWT payload.

---

## 4. Core Business Workflow

```
┌──────────────────────────────────────────────────────────────────┐
│ ISSUE LIFECYCLE                                                   │
│                                                                   │
│  Government                                                       │
│    │  POST /api/v1/government_issues          → government_issue  │
│    │                                                              │
│  Organization                                                     │
│    │  POST /api/v1/issue_solutions            → issue_solution    │
│    │                                                              │
│  Individual                                                       │
│    │  POST /api/v1/issue_solutions/upvote     → upvote +1         │
│    │  POST /api/v1/issue_solutions/interest   → contributor row   │
│    │                                                              │
│  Government                                                       │
│    │  POST /api/v1/government_issues/accept_solution              │
│    │    ├── SET proposal_status = 1 (accepted), rest = -1         │
│    │    ├── SET government_issue.selected_solution_id             │
│    │    ├── INSERT outbox_event (issue_solution.accepted)         │
│    │    ├── GET solution → GET issue                              │
│    │    ├── INSERT project (derived from solution + issue data)   │
│    │    └── UPDATE issue_solution.project_id = new_project.id     │
└──────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│ PROJECT + INTELLIGENCE LIFECYCLE                                  │
│                                                                   │
│  GET /api/v1/projects                  → list all projects        │
│  POST /api/v1/projects/by_id           → single project detail    │
│                                                                   │
│  GET /api/v1/intelligence/projects     → ML project catalog       │
│  POST /api/v1/intelligence/readiness   → readiness score report   │
│  POST /api/v1/intelligence/investors   → ranked investor matches  │
│  POST /api/v1/intelligence/grants      → grant retrieval results  │
│  POST /api/v1/intelligence/contributors→ contributor matches      │
└──────────────────────────────────────────────────────────────────┘
```

---

## 5. Database Schema Overview

The PostgreSQL database uses the `ecowise` schema. Tables are defined in `Ecowise/db/dbschemas/` and queries in `Ecowise/db/queries/`. Go code is generated from these by `sqlc`.

### Core entity relationships

```
platform_user
  │  (user_type_id → user_type)
  ├── individual_profile
  ├── organization_profile
  └── government_profile

government_issue
  │  (government_user_id → platform_user)
  └── issue_solution
        │  (organization_user_id → platform_user)
        │  (project_id → project)
        ├── issue_solution_upvote
        │     (voter_user_id → platform_user)
        └── issue_solution_contributor_interest
              (interested_user_id → platform_user)

project
  │  (owner_user_id → platform_user)
  ├── project_funding_interest
  ├── project_required_skill
  ├── project_tag_map
  ├── impact_evidence
  ├── match_result
  └── collaboration_request

outbox_event           ← transactional outbox for async processing
ml_inference_job       ← ML job queue consumed by Python worker
audit_log              ← immutable event record for all writes
```

### Status conventions

Most domain tables carry a `status_id` column using values from the `ecowise.status` lookup table:
- `1` = active / published
- `-1` = soft-deleted / withdrawn
- Other positive integers = domain-specific states (e.g. proposal accepted = proposal_status 1)

### Outbox pattern

Every write that needs downstream processing (acceptance, project creation) inserts an `outbox_event` row in the same database transaction. The Go orchestration worker polls this table and creates `ml_inference_job` records, which the Python worker then processes. This decouples ML computation from the HTTP request path.

---

## 6. Intelligence Service Architecture

```
HTTP Request (from Go proxy)
        │
        ▼
FastAPI Router  (app/main.py)
        │
        ▼
MatchingService  (services/matching_service.py)
        │
        ├── Feature store  (data/feature_store/*.parquet)
        ├── Vector index   (data/vectors/*.npy)
        └── ML models      (LightGBM / XGBoost / scikit-learn)
              │
              ├── Readiness scorer    ─── multi-factor weighted score
              ├── Investor matcher    ─── scored ranking with rationale
              ├── Grant retriever     ─── semantic similarity search
              └── Contributor matcher ─── skill + availability matching
```

The ML service follows a **load-once, serve-many** pattern. All models and embeddings are loaded at application startup. Individual requests are pure computation with no blocking I/O.

**ML pipeline** (offline, run from `scripts/`):

```
data/raw/*.json
      │  scripts/ingest/load_data.py
      ▼
data/interim/*.parquet
      │  scripts/normalize/taxonomy.py
      ▼
data/processed/
      │  scripts/build_features/feature_pipeline.py
      ▼
data/feature_store/*.parquet  +  data/vectors/*.npy
```

---

## 7. Frontend Architecture

```
src/
├── api/           Typed fetch wrappers — one file per domain
│   ├── auth.ts        login, register (3 roles)
│   ├── issues.ts      issue + proposal CRUD, upvote, interest, acceptance
│   ├── project.ts     project list + detail
│   └── intelligence.ts readiness, matching, catalog
│
├── auth/
│   ├── AuthContext.tsx   JWT session state; fires ecowise:auth-unauthorized on 401
│   └── ProtectedRoute.tsx redirect unauthenticated users to /login
│
├── lib/
│   └── session.ts     sessionStorage read/write; preview mode support
│
├── pages/         One component per route (~40 pages across 3 role journeys)
│   ├── Government   IssueComposer, Projects, ProposalCompare, ProposalDetail
│   ├── Organization ProposalBuilder, OrgProposals, OrgWins, OrgProfile
│   └── Individual   Discovery, Upvotes, Contributing, IndividualProfile
│
└── components/
    ├── ProtectedAppShell.tsx  authenticated layout wrapper
    └── ui/                    reusable UI primitives (Badge, Card, Progress, …)
```

### Session lifecycle

```
Login success
    └── saveSession(token, expires_at, user_id, roles)
              │  sessionStorage
              ▼
    isSessionValid() checks expiry (30s clock skew buffer)
              │
              ▼
    API call returns 401
              └── clearSession()  +  dispatch ecowise:auth-unauthorized
                        │
                        ▼
                  AuthContext listener → navigate /login?session=expired
```

### Preview mode

`enablePreviewMode()` writes a fake session (`user_id=9001`, all roles, expiry year 2099) into `sessionStorage` without a real JWT token. Preview pages render with this identity. All actual API calls from preview mode will return 401 from the Go backend, so preview pages must not depend on live data.

---

## 8. Deployment Architecture

```
Render Cloud
├── ecowise-api-staging   (Go, Starter plan)
│     buildCommand: sqlc generate && go build
│     startCommand: ./bin/ecowise
│     env: DATABASE_URL, JWT_SECRET, INTELLIGENCE_API_URL, ALLOWED_ORIGINS
│
├── ecowise-ml-staging    (Python, Free plan)
│     buildCommand: pip install -r requirements.txt
│     startCommand: uvicorn app.main:app
│     env: ECOWISE_DATABASE_URL, ML_WORKER_ENABLED
│
└── ecowise-web-staging   (Static site)
      buildCommand: npm ci && npm run build
      publish: dist/
      env: VITE_API_URL → ecowise-api-staging URL
```

**CORS:** The Go API allows origins listed in `ALLOWED_ORIGINS`. In staging this is set to the Render frontend URL. Locally it defaults to `*`.

**Database:** PostgreSQL is hosted on Render as a managed database. Both the Go API (`DATABASE_URL`) and the Python service (`ECOWISE_DATABASE_URL`) connect to it. The Python service uses it for reading `ml_inference_job` records from the orchestration queue.

---

## 9. Key Design Constraints and Trade-offs

| Decision | Rationale | Trade-off |
|---|---|---|
| Go proxies all ML requests | Auth enforcement; frontend simplicity | Adds latency hop for intelligence pages |
| `sessionStorage` not `localStorage` | Session clears on tab close, reducing stale-token risk | Users must log in again after closing the browser |
| `db/generated` from sqlc | Type-safe DB access; no string-based query errors | Must run `sqlc generate` before building; generated files not committed |
| Outbox pattern for ML jobs | ML processing decoupled from HTTP; resilient to Python downtime | Eventual consistency; ML results lag writes by one worker poll cycle |
| Project creation on acceptance (best-effort) | Acceptance transaction stays clean; project creation is non-critical | If project creation fails, project must be created manually or via outbox recovery |
| Preview mode bypasses auth | Demo without a live backend | Preview pages must use mock data; live API calls from preview will 401 |

---

## 10. Local Development Checklist

```bash
# 1. Start PostgreSQL
cd Ecowise && docker compose up -d

# 2. Bootstrap schema + seed data
powershell -ExecutionPolicy Bypass -File .\scripts\bootstrap-local-db.ps1  # Windows
./test/setup/load_fixtures.sh                                               # Linux/macOS

# 3. Start Go API
./build.sh && ./bin/ecowise
# → http://localhost:8080/health

# 4. Start Python ML service
cd ../backend && source venv/bin/activate && uvicorn app.main:app --port 8000
# → http://localhost:8000/health

# 5. Start frontend
cd ../Ecowise-web/frontend && npm run dev
# → http://localhost:5173
```

Minimum env for local `.env` in Go:
```
DATABASE_URL=postgres://ecowise:ecowise@localhost:5432/ecowise?sslmode=disable
JWT_SECRET=local_dev_secret
INTELLIGENCE_API_URL=http://localhost:8000
ALLOWED_ORIGINS=http://localhost:5173
```
