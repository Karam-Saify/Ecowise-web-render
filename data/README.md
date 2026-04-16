# Ecowise Data

ML datasets and feature stores used by the Python intelligence service.

---

## Directory Layout

```
data/
├── raw/              Source JSON files — projects, investors, grants, volunteers, activities
├── interim/          Cleaned parquet files after initial ingestion (not committed)
├── processed/        Normalized and merged data (not committed)
├── feature_store/    ML-ready feature tables in parquet format (committed)
└── vectors/          Sentence-transformer embeddings as numpy .npy files (committed)
```

`interim/` and `feature_store/` and `vectors/` are listed in `.gitignore` at the repo root. The `raw/` JSON files are committed as the authoritative source.

---

## Data Sources

| File | Description |
|---|---|
| `raw/projects.json` | Sustainability project profiles with sector, geography, and SDG alignment |
| `raw/investors.json` | Impact investor profiles with sector focus and geographic mandate |
| `raw/grants_sustainability_calls.json` | Open grant calls from sustainability funders |
| `raw/grants_sustainability_enriched.json` | Grants enriched with additional metadata |
| `raw/volunteers.json` | Volunteer/contributor profiles with skills and availability |
| `raw/iati_ecowise_activities_fast.json` | IATI-standard development activity data |

---

## Rebuilding the Feature Store

Run the full pipeline after updating raw data:

```bash
# From repo root
python scripts/ingest/load_data.py
python scripts/normalize/taxonomy.py
python scripts/build_features/feature_pipeline.py
```

Output lands in `data/feature_store/` and `data/vectors/`.

Restart the Python intelligence service to pick up updated artefacts:

```bash
uvicorn app.main:app --reload --port 8000
```

---

## Feature Store Schema

Each parquet file in `feature_store/` is a flat table of engineered features consumed by ML models at prediction time. The Python service reads these at startup via `MatchingService.load_artifacts()`. Column schemas are defined in `backend/app/ml/features/`.
