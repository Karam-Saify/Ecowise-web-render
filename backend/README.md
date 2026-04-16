# Ecowise Intelligence Service

Python FastAPI service that provides ML-powered readiness scoring, investor/grant/contributor matching, and platform analytics. It is an internal service called only by the Go API — never directly from the browser.

---

## What This Service Does

| Endpoint | Description |
|---|---|
| `GET /health` | Health check |
| `GET /api/v1/catalog/projects` | List all projects in the ML dataset |
| `POST /projects/{id}/score-readiness` | Compute readiness score for a project |
| `GET /projects/{id}/enrich` | Enrich a project with derived attributes |
| `POST /projects/{id}/match-investors` | Return ranked investor matches |
| `POST /projects/{id}/match-grants` | Return semantically matched grants |
| `POST /projects/{id}/match-contributors` | Return contributor matches |
| `GET /api/v1/analytics/overview` | Platform-level analytics overview |

---

## Architecture

```
FastAPI app (main.py)
      │
      │  startup: load all ML artefacts
      ▼
MatchingService
      ├── feature_store/  (parquet files)
      ├── vectors/         (numpy embeddings)
      └── ML models
            ├── ReadinessScorer    multi-factor weighted score
            ├── InvestorMatcher    LightGBM / XGBoost ranking
            ├── GrantRetriever     sentence-transformer semantic search
            └── ContributorMatcher skill + availability scoring

GlobalAnalyticsService
      └── aggregates over MatchingService data

MLJobOrchestrationService
      └── background loop: polls ml_inference_job table, runs models, writes results
```

Models and embeddings are loaded **once at startup**. Requests are pure computation — no blocking database writes on the hot path.

---

## Directory Structure

```
backend/
├── app/
│   ├── main.py               FastAPI app, lifespan, route registration
│   ├── core/
│   │   ├── config.py         Pydantic settings (env vars)
│   │   ├── database.py       PostgreSQL connection (for ML job worker)
│   │   └── geography.py      Country/region helpers
│   ├── api/                  Route handlers
│   ├── analytics/            Analytics aggregation logic
│   ├── ml/
│   │   ├── embeddings/       Sentence transformer wrappers
│   │   ├── explainability/   SHAP / factor contribution explanations
│   │   ├── features/         Feature engineering pipeline
│   │   ├── matchers/         Investor and contributor matching models
│   │   ├── pipelines/        End-to-end ML pipelines
│   │   ├── retrievers/       Grant and activity semantic retrieval
│   │   └── scorers/          Readiness and credibility scorers
│   ├── models/               Pydantic domain models
│   ├── repositories/         DB access for ML job records
│   ├── schemas/
│   │   └── responses.py      API response schemas
│   ├── services/
│   │   ├── matching_service.py       core ML orchestration
│   │   ├── analytics_service.py      platform analytics
│   │   └── job_orchestration_service.py  ML background worker
│   └── tasks/                async background task helpers
├── tests/                    Test suite
├── requirements.txt
└── .env.render.example
```

---

## Local Setup

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the service
uvicorn app.main:app --reload --port 8000
```

Verify: `curl http://localhost:8000/health` → `{"status":"healthy","version":"1.0.0"}`

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `ECOWISE_DATABASE_URL` | `postgresql+psycopg://ecowise:ecowise@localhost:5432/ecowise` | PostgreSQL connection string (used by ML job worker) |
| `ML_WORKER_ENABLED` | `true` | Enable background ML job processing loop |
| `ML_WORKER_POLL_INTERVAL_SECONDS` | `5` | How often the worker polls for new jobs |
| `ML_WORKER_BATCH_SIZE` | `5` | Jobs processed per poll cycle |
| `ML_MAX_MATCH_RESULTS` | `10` | Maximum matches returned per request |
| `EMBEDDER_MODEL` | `all-MiniLM-L6-v2` | Sentence transformer model for vector embeddings |

Copy `.env.render.example` to `.env` and fill in production values.

---

## Data Pipeline

The ML feature stores and vector indices are built offline by scripts in `../scripts/`. They are committed to `data/feature_store/` and `data/vectors/` and loaded at service startup.

```
data/raw/          JSON source files (projects, investors, grants, volunteers)
      │  scripts/ingest/load_data.py
      ▼
data/interim/      Cleaned parquet files
      │  scripts/normalize/taxonomy.py
      ▼
data/processed/    Normalized data
      │  scripts/build_features/feature_pipeline.py
      ▼
data/feature_store/  ML-ready feature tables (parquet)
data/vectors/        Embedding vectors (numpy .npy files)
```

To rebuild the feature store after updating raw data:

```bash
cd ..
python scripts/build_features/feature_pipeline.py
```

---

## ML Job Worker

When the Go API accepts a proposal, it writes an `outbox_event` with type `issue_solution.accepted`. The Go orchestration worker converts this into an `ml_inference_job` record in PostgreSQL. The Python worker loop (`MLJobOrchestrationService`) polls this table, runs the relevant ML model, and writes results back.

This decouples ML computation from the HTTP request path. If the Python service is temporarily unavailable, jobs accumulate and are processed when it restarts.

Worker can be disabled for local development by setting `ML_WORKER_ENABLED=false`.

---

## Tests

```bash
cd backend
pytest tests/ -v
```
