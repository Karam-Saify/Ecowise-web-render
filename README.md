# Ecowise Platform

Ecowise is a sustainability coordination platform that connects governments, organizations, and individuals around public-interest challenges. A government publishes a problem; organizations compete with structured proposals; individuals upvote and offer to contribute; government accepts the best proposal; the accepted proposal becomes a tracked delivery project with AI-powered readiness scoring and investor matching.

---

## Repository Layout

```
EcoAI/
├── Ecowise/          Go API server — authentication, business logic, PostgreSQL
├── backend/          Python intelligence service — ML matching, readiness scoring, analytics
├── Ecowise-web/      React + TypeScript frontend
├── data/             Raw and processed ML datasets
├── artifacts/        Model outputs and logs (not committed)
├── docs/             Architecture, design system, and API documentation
└── scripts/          Data ingestion and ML pipeline utilities
```

All three services are independently deployable. In production they communicate over HTTPS. Locally they run on separate ports with environment variables wiring them together.

---

## Three-Service Architecture

```
Browser (React)
      │  VITE_API_URL
      ▼
Go API  :8080          ── JWT + role middleware ──▶ PostgreSQL
      │  INTELLIGENCE_API_URL
      ▼
Python ML  :8000       ── ML models, embeddings, vector search
```

The frontend never calls the Python service directly. The Go API acts as the single gateway, enforcing authentication before proxying intelligence requests. This keeps the ML service an internal implementation detail.

Full architecture detail: [`docs/architecture/ARCHITECTURE.md`](docs/architecture/ARCHITECTURE.md)

---

## Quick Start

### Prerequisites

| Tool | Version | Required by |
|---|---|---|
| Go | 1.22+ | Go API server |
| sqlc | latest | Go code generation |
| Docker + Docker Compose | any | local PostgreSQL |
| Python | 3.11+ | Intelligence service |
| Node.js | 18+ | Frontend |

---

### 1. Database

```bash
cd Ecowise
docker compose up -d
# Windows
powershell -ExecutionPolicy Bypass -File .\scripts\bootstrap-local-db.ps1
# Linux/macOS
./test/setup/load_fixtures.sh
```

---

### 2. Go API server

```bash
cd Ecowise
cp .env.render.example .env      # edit with real values
./build.sh                        # generates sqlc, lints, builds
./bin/ecowise                     # runs on :8080
```

Environment variables: see [`Ecowise/README.md`](Ecowise/README.md#environment-variables)

---

### 3. Python intelligence service

```bash
cd backend
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Environment variables: see [`backend/README.md`](backend/README.md#environment-variables)

---

### 4. Frontend

```bash
cd Ecowise-web/frontend
cp .env.render.example .env
# set VITE_API_URL=http://localhost:8080
npm install
npm run dev                       # runs on :5173
```

Environment variables: see [`Ecowise-web/README.md`](Ecowise-web/README.md#environment-variables)

---

## User Roles

| Role | What they do |
|---|---|
| **Government** | Publish issues, review proposals, accept solutions, track project delivery |
| **Organization** | Discover issues, submit proposals, manage accepted work |
| **Individual** | Upvote proposals, register contributor interest, build a public profile |

---

## Core Workflow

```
Government publishes issue
        │
        ▼
Organizations submit proposals
        │
        ▼
Individuals upvote + express interest
        │
        ▼
Government accepts winning proposal
        │
        ▼
Project record created automatically
        │
        ▼
AI readiness scoring + investor/grant/contributor matching
```

---

## Deployment

All three services are deployed from the root Render blueprint:

- [`render.yaml`](render.yaml)

That blueprint defines:

| Service | Render name | Root dir |
|---|---|---|
| Go API | `ecowise-api-staging` | `Ecowise` |
| Python ML | `ecowise-ml-staging` | `backend` |
| Frontend | `ecowise-web-staging` | `Ecowise-web/frontend` |

This repo is now the deployment control plane. The old service-local blueprints are no longer the source of truth.

---

## Root Ops Commands

Use the root scripts when you want one clean entrypoint for setup, checks, and smoke validation.

```powershell
powershell -ExecutionPolicy Bypass -File scripts\bootstrap.ps1
powershell -ExecutionPolicy Bypass -File scripts\check.ps1
powershell -ExecutionPolicy Bypass -File scripts\smoke.ps1 -ApiUrl http://localhost:8080 -MlUrl http://localhost:8000 -FrontendUrl http://localhost:5173
```

- `bootstrap.ps1` checks tool availability and creates missing local `.env` files from the Render examples.
- `check.ps1` runs the repo audit, validates the root `render.yaml`, runs frontend typecheck when dependencies exist, and runs Go/Python tests when those toolchains are available.
- `smoke.ps1` verifies the local or deployed frontend, Go API health, and ML health endpoints from one place.

---

## Documentation Index

| Document | Description |
|---|---|
| [`docs/architecture/ARCHITECTURE.md`](docs/architecture/ARCHITECTURE.md) | Full system design, data flow, DB schema overview |
| [`docs/architecture/full_stack_test_cases.md`](docs/architecture/full_stack_test_cases.md) | End-to-end QA test cases by role and feature area |
| [`docs/architecture/ecowise_complete_platform_blueprint.md`](docs/architecture/ecowise_complete_platform_blueprint.md) | Product vision and feature roadmap |
| [`docs/design-system/`](docs/design-system/) | UI component library and page specifications |
| [`Ecowise/README.md`](Ecowise/README.md) | Go API setup, build, and testing guide |
| [`backend/README.md`](backend/README.md) | Python ML service setup and data pipeline |
| [`Ecowise-web/README.md`](Ecowise-web/README.md) | Frontend setup and page inventory |
