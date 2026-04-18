# Render Staging Deployment

Use this as the shortest reliable path to get the live frontend talking to the live backend on Render.

## Create These 3 Services

1. `ecowise-web-staging`
   - Repo: `Ecowise-web`
   - Blueprint file: `Ecowise-web/render.yaml`
   - Important env:
     - `VITE_API_URL=https://<your-ecowise-api-staging>.onrender.com`

2. `ecowise-api-staging`
   - Repo: `Ecowise`
   - Blueprint file: `Ecowise/render.yaml`
   - Important env:
     - `DATABASE_URL`
     - `JWT_SECRET`
     - `ALLOWED_ORIGINS=https://<your-frontend-staging>.onrender.com,http://localhost:5173`
     - `INTELLIGENCE_API_URL=https://<your-ecowise-ml-staging>.onrender.com`

3. `ecowise-ml-staging`
   - Repo: root `EcoAI` repo
   - Blueprint file: `render.yaml`
   - Root dir: `backend`
   - Important env:
      - `ECOWISE_DATABASE_URL`

## Do It In This Order

1. Create a separate staging Postgres database on Render.
2. Deploy `ecowise-api-staging` and point `DATABASE_URL` to the staging database.
3. Deploy `ecowise-ml-staging` and point `ECOWISE_DATABASE_URL` to the same staging database.
4. Deploy `ecowise-web-staging` and set `VITE_API_URL` to the Go API staging URL.
5. Update `ALLOWED_ORIGINS` on the Go API to match the final frontend staging URL.

## Required Env Values

### Go API

```env
DATABASE_URL=<render postgres url>
JWT_SECRET=<long random secret>
JWT_ISSUER=ecowise
ALLOWED_ORIGINS=https://<your-frontend-staging>.onrender.com,http://localhost:5173
INTELLIGENCE_API_URL=https://<your-ecowise-ml-staging>.onrender.com
ECOWISE_DB_SCHEMA=ecowise
ORCHESTRATION_WORKER_ENABLED=true
ORCHESTRATION_POLL_INTERVAL_SECONDS=5
ORCHESTRATION_BATCH_SIZE=10
```

### Python ML

```env
ECOWISE_DATABASE_URL=<same render postgres url>
ML_WORKER_ENABLED=true
ML_WORKER_POLL_INTERVAL_SECONDS=5
ML_WORKER_BATCH_SIZE=5
ML_MAX_MATCH_RESULTS=10
```

### Frontend

```env
VITE_API_URL=https://<your-ecowise-api-staging>.onrender.com
```

## Branch workflow

Create the same feature branch name in each repo so review is easy:

- `feature/staging-review`

Use that branch when creating the Render services so production stays untouched.

## Verify In This Order

1. Open the frontend staging URL.
2. Confirm `/health` returns `ok` on the Go API staging URL.
3. Confirm `/health` returns `healthy` on the ML staging URL.
4. Register or log in through the staging frontend.
5. Create or update a project/issue/solution.
6. Confirm records appear in:
   - `ecowise.outbox_event`
   - `ecowise.entity_feature_snapshot`
   - `ecowise.ml_inference_job`
   - `ecowise.match_result`
   - `ecowise.graph_edge`

## Notes

- Use a staging database, never production, for branch previews.
- The frontend should point to the Go API only.
- The Go API must point to the ML service through `INTELLIGENCE_API_URL`.
- The full matching display in the UI still depends on read APIs serving persisted `match_result` and `graph_edge`.
