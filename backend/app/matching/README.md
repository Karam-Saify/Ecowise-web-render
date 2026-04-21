# Ecowise Vector Matching Engine

Matches projects and government issues to the right people and organisations
using dense vector embeddings (cosine similarity) combined with structured
rule-based scoring pulled directly from the Ecowise PostgreSQL database.

---

## How it works

### Step 1 — Load entities from the database

`loader.py` runs four SQL queries against the live Ecowise DB:

| Entity | Source tables | Filter |
|---|---|---|
| **projects** | `project` ⨝ `sustainability_sector` ⨝ `project_stage` ⨝ `project_required_skill` ⨝ `skill` | `status_id = 1`, `is_private = FALSE` |
| **gov_issues** | `government_issue` ⨝ `sustainability_sector` | `status_id = 1`, no accepted solution yet |
| **individuals** | `platform_user` ⨝ `individual_profile` ⨝ `user_skill` ⨝ `skill` | `availability_status IN (13=OPEN_TO_COLLAB, 14=OPEN_TO_VOLUNTEER)` |
| **organizations** | `platform_user` ⨝ `organization_profile` ⨝ `impact_evidence` ⨝ `user_skill` | `status_id = 1` |

---

### Step 2 — Compose rich text per entity

`composers.py` turns each database row into a single descriptive string by
concatenating its most semantically meaningful fields:

```
Project:      "Project: Solar Grid | Sector: Renewable Energy | Stage: pilot |
               Country: Lebanon | Skills needed: Electrical Engineering, Project Management |
               Implementation needs: ... | Description: ..."

Individual:   "Name: Sara K. | Headline: Environmental Engineer | Country: Jordan |
               Skills: GIS, Data Analysis | Bio: ..."

Organization: "Organization: Green Builders NGO | Kind: ngo | Country: Lebanon |
               Mission: ... | Implementation capacity: ..."
```

---

### Step 3 — Embed and index

`embedder.py` encodes these texts using **`all-MiniLM-L6-v2`** (sentence-transformers).
Vectors are L2-normalised, so dot-product = cosine similarity.

All entity embeddings are loaded into RAM at startup as NumPy arrays:

```
projects_embs    (N_projects,    384)
issues_embs      (N_issues,      384)
individuals_embs (N_individuals, 384)
organizations_embs (N_orgs,      384)
```

---

### Step 4 — Score each pair

For a query (project or issue), the engine computes cosine similarity against
every candidate embedding in O(N) and passes the score to a **scorer function**
in `scorers.py`.

Each scorer returns a `MatchScore` with six components that map 1-to-1 onto
the `match_result` table columns:

```
total_score      weighted sum of all components (0–100)
sector_score     sector/skill-category overlap
geography_score  country exact match / same region / remote
skills_score     required-skills vs user-skills overlap
funding_score    funding readiness signal
credibility_score  verification status + impact evidence count
```

#### Scoring weights per match type

| Match type | semantic | sector | geography | skills | funding | credibility |
|---|---|---|---|---|---|---|
| `project_volunteer` | 0.20 | 0.10 | 0.15 | 0.40 | — | 0.15 |
| `project_ngo` | 0.30 | 0.25 | 0.20 | — | — | 0.25 |
| `project_investor` | 0.20 | 0.25 | 0.15 | — | 0.20 | 0.20 |
| `gov_issue_ngo` | 0.35 | 0.25 | 0.25 | — | — | 0.15 |
| `gov_issue_volunteer` | 0.25 | 0.10 | 0.15 | 0.40 | — | 0.10 |

---

### Step 5 — Persist results

`writer.py` writes every `MatchResult` to `ecowise.match_result`:

- Soft-deletes any existing active row for the same
  `(project_id, matched_user_id, match_type)` triple.
- Inserts the fresh scored row.
- Old rows (status_id = -1) are kept as history.

Government issue matches use `issue_id` in the `project_id` column;
`match_type` prefix (`gov_issue_*`) distinguishes them.

---

## Package layout

```
backend/app/matching/
├── __init__.py      package marker
├── loader.py        DB → DataFrames (4 SQL queries, canonical column names)
├── composers.py     row → rich text string (one function per entity type)
├── embedder.py      sentence-transformers wrapper, lazy model load
├── scorers.py       5 pure scoring functions → MatchScore dataclass
├── engine.py        MatchingEngine singleton (load, match_project, match_gov_issue)
├── writer.py        persist MatchResult list → ecowise.match_result
└── router.py        FastAPI router mounted at /matching/*
```

---

## API endpoints

All endpoints are mounted at `/matching`.

### Engine management

```
POST /matching/load
```
Pulls all entities from the DB, composes text, builds embeddings, loads into
RAM.  Call once after startup or after significant data changes.
Requires `ECOWISE_DATABASE_URL` env var.

```
GET /matching/status
```
Returns engine health and entity counts.

---

### Project matching

```
POST /matching/projects/{project_id}?top_k=10&persist=true
```
Runs three match types for the given project and (by default) writes results
to `ecowise.match_result`.

Returns:
```json
{
  "project_id": 42,
  "rows_saved": 28,
  "volunteer_count": 10,
  "ngo_count": 9,
  "investor_count": 9,
  "volunteers": [...],
  "ngo":        [...],
  "investors":  [...]
}
```

Each match result item:
```json
{
  "candidate_user_id": 17,
  "candidate_name":    "Sara K.",
  "match_type":        "project_volunteer",
  "total_score":       78.4,
  "sector_score":      60.0,
  "geography_score":   100.0,
  "skills_score":      85.0,
  "funding_score":     0.0,
  "credibility_score": 100.0,
  "semantic_score":    71.2,
  "rationale":         ["Strong skill coverage", "Same-country fit", "Actively volunteering"]
}
```

```
GET /matching/projects/{project_id}
```
Returns saved `match_result` rows from the DB (no re-computation).

---

### Government issue matching

```
POST /matching/issues/{issue_id}?top_k=10&persist=true
```
Runs `gov_issue_ngo` and `gov_issue_volunteer` match types.

```
GET /matching/issues/{issue_id}
```
Returns saved match results from the DB.

---

## Startup integration

`main.py` auto-loads the engine at startup when `ECOWISE_DATABASE_URL` is set:

```python
if db_url:
    matching_engine.load(db_url)
```

If the variable is not set (e.g. local dev without a DB), the engine starts
unloaded and can be loaded later via `POST /matching/load`.

---

## Environment variable

```
ECOWISE_DATABASE_URL=postgresql://user:pass@host:5432/dbname
```

The same variable used by the rest of the FastAPI app.

---

## Dependencies

Already in the project's requirements:
- `sentence-transformers` — embedding model
- `scikit-learn` — cosine similarity
- `numpy`, `pandas` — array and DataFrame operations
- `sqlalchemy` — DB queries and write-back
- `fastapi` — router
