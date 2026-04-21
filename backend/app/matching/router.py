"""
router.py — FastAPI router for the Ecowise matching system.

Mount into main.py with:
    from app.matching.router import router as matching_router
    app.include_router(matching_router)

Endpoints:
  POST /matching/load                       — load/reload engine from DB
  GET  /matching/status                     — engine health & entity counts

  POST /matching/projects/{project_id}      — run all project match types
  GET  /matching/projects/{project_id}      — read saved results from DB

  POST /matching/issues/{issue_id}          — run all gov_issue match types
  GET  /matching/issues/{issue_id}          — read saved results from DB
"""

from __future__ import annotations

import os

from fastapi import APIRouter, HTTPException, Query

from .engine import MatchResult, engine
from .writer import save_issue_matches, save_project_matches

router = APIRouter(prefix="/matching", tags=["matching"])

DATABASE_URL: str = os.environ.get("ECOWISE_DATABASE_URL", "")


# ---------------------------------------------------------------------------
# Engine management
# ---------------------------------------------------------------------------

@router.post("/load", summary="Load or reload the matching engine from DB")
def load_engine():
    """
    Pull all projects, gov issues, individuals, and organisations from
    the Ecowise PostgreSQL DB, compose embeddings, and load into RAM.

    Call this once after startup (or after significant data changes).
    Requires ECOWISE_DATABASE_URL to be set in the environment.
    """
    if not DATABASE_URL:
        raise HTTPException(
            status_code=500,
            detail="ECOWISE_DATABASE_URL environment variable is not set.",
        )
    try:
        engine.reload(DATABASE_URL)
        return {"status": "ok", **engine.stats()}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@router.get("/status", summary="Engine health and entity counts")
def engine_status():
    return {"status": "ok" if engine.is_loaded else "not_loaded", **engine.stats()}


# ---------------------------------------------------------------------------
# Project matching
# ---------------------------------------------------------------------------

@router.post(
    "/projects/{project_id}",
    summary="Run matching for a project and persist results",
)
def run_project_matching(
    project_id: int,
    top_k:      int  = Query(default=10, ge=1, le=50),
    persist:    bool = Query(default=True),
):
    """
    Runs three match types for the given project:
      - **project_volunteer**: ranks individuals by skill + geography + availability
      - **project_ngo**: ranks organisations as implementation partners
      - **project_investor**: ranks organisations as potential funders

    Results are persisted to `ecowise.match_result` unless `persist=false`.
    """
    _require_loaded()
    matches = engine.match_project(project_id, top_k=top_k)

    if not any(matches.values()):
        raise HTTPException(
            status_code=404,
            detail=f"Project {project_id} not found in engine. "
                   "Reload the engine via POST /matching/load.",
        )

    saved = 0
    if persist and DATABASE_URL:
        saved = save_project_matches(
            project_id  = project_id,
            volunteers  = matches["volunteers"],
            ngo         = matches["ngo"],
            investors   = matches["investors"],
            database_url= DATABASE_URL,
        )

    return {
        "project_id":        project_id,
        "rows_saved":        saved,
        "volunteer_count":   len(matches["volunteers"]),
        "ngo_count":         len(matches["ngo"]),
        "investor_count":    len(matches["investors"]),
        "volunteers":        [r.to_dict() for r in matches["volunteers"]],
        "ngo":               [r.to_dict() for r in matches["ngo"]],
        "investors":         [r.to_dict() for r in matches["investors"]],
    }


@router.get(
    "/projects/{project_id}",
    summary="Read saved match results for a project from DB",
)
def get_project_matches(project_id: int):
    """
    Returns the saved match_result rows for this project from PostgreSQL,
    ordered by total_score descending.  Does NOT re-run the ML matching.
    """
    rows = _read_match_results(project_id)
    return {"project_id": project_id, "results": rows}


# ---------------------------------------------------------------------------
# Government issue matching
# ---------------------------------------------------------------------------

@router.post(
    "/issues/{issue_id}",
    summary="Run matching for a government issue and persist results",
)
def run_issue_matching(
    issue_id: int,
    top_k:    int  = Query(default=10, ge=1, le=50),
    persist:  bool = Query(default=True),
):
    """
    Runs two match types for the given government issue:
      - **gov_issue_ngo**: ranks organisations as solution implementers
      - **gov_issue_volunteer**: ranks individuals as contributors

    Results are persisted to `ecowise.match_result` (using `issue_id` in the
    `project_id` column; distinguished by `match_type` prefix `gov_issue_*`).
    """
    _require_loaded()
    matches = engine.match_gov_issue(issue_id, top_k=top_k)

    if not any(matches.values()):
        raise HTTPException(
            status_code=404,
            detail=f"Gov issue {issue_id} not found in engine. "
                   "Reload the engine via POST /matching/load.",
        )

    saved = 0
    if persist and DATABASE_URL:
        saved = save_issue_matches(
            issue_id     = issue_id,
            ngo          = matches["ngo"],
            volunteers   = matches["volunteers"],
            database_url = DATABASE_URL,
        )

    return {
        "issue_id":       issue_id,
        "rows_saved":     saved,
        "ngo_count":      len(matches["ngo"]),
        "volunteer_count":len(matches["volunteers"]),
        "ngo":            [r.to_dict() for r in matches["ngo"]],
        "volunteers":     [r.to_dict() for r in matches["volunteers"]],
    }


@router.get(
    "/issues/{issue_id}",
    summary="Read saved match results for a government issue from DB",
)
def get_issue_matches(issue_id: int):
    rows = _read_match_results(issue_id)
    return {"issue_id": issue_id, "results": rows}


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _require_loaded():
    if not engine.is_loaded:
        raise HTTPException(
            status_code=503,
            detail="Matching engine not loaded. POST /matching/load first.",
        )


def _read_match_results(entity_id: int) -> list[dict]:
    """
    Query match_result from PostgreSQL for a given entity_id.
    Works for both projects and gov_issues (both stored in `project_id` column).
    """
    if not DATABASE_URL:
        return []
    try:
        from sqlalchemy import create_engine, text

        url = DATABASE_URL
        if url.startswith("postgres://"):
            url = url.replace("postgres://", "postgresql+psycopg://", 1)
        elif url.startswith("postgresql://") and "+psycopg" not in url:
            url = url.replace("postgresql://", "postgresql+psycopg://", 1)

        eng = create_engine(url, pool_pre_ping=True)
        with eng.connect() as conn:
            rows = conn.execute(
                text("""
                    SELECT
                        id, matched_user_id, match_type,
                        total_score, sector_score, geography_score,
                        skills_score, funding_score, credibility_score,
                        explanation_json, model_version, created_on
                    FROM ecowise.match_result
                    WHERE project_id = :eid
                      AND status_id  = 1
                    ORDER BY total_score DESC
                """),
                {"eid": entity_id},
            ).fetchall()
        return [dict(r._mapping) for r in rows]
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"DB read failed: {exc}")
