"""
writer.py — persist MatchResult objects into ecowise.match_result.

The write strategy:
  1. Soft-delete any existing active row for the same
     (project_id / issue_id, matched_user_id, match_type) triple.
  2. Insert the fresh result.

This avoids a UNIQUE constraint requirement on the table while keeping
the history browsable (old rows have status_id = -1).

The `project_id` column in match_result is used for BOTH project and
gov_issue matches.  For government issue matches we store the issue_id
in `project_id` — the Go backend uses `match_type` to distinguish them.
"""

from __future__ import annotations

import json
import logging
from typing import Any

from sqlalchemy import create_engine, text
from sqlalchemy.orm import Session, sessionmaker

from .engine import MatchResult

MODEL_VERSION = "ecowise-minilm-v1"

log = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# SQLAlchemy session factory (built lazily from DATABASE_URL)
# ---------------------------------------------------------------------------

_SessionLocal: sessionmaker | None = None


def _get_session_factory(database_url: str) -> sessionmaker:
    global _SessionLocal
    if _SessionLocal is None:
        if database_url.startswith("postgres://"):
            database_url = database_url.replace("postgres://", "postgresql+psycopg://", 1)
        elif database_url.startswith("postgresql://") and "+psycopg" not in database_url:
            database_url = database_url.replace("postgresql://", "postgresql+psycopg://", 1)
        engine = create_engine(database_url, pool_pre_ping=True)
        _SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    return _SessionLocal


# ---------------------------------------------------------------------------
# Single-row upsert
# ---------------------------------------------------------------------------

_SOFT_DELETE_SQL = text("""
    UPDATE ecowise.match_result
       SET status_id  = -1,
           updated_on = NOW()
     WHERE project_id      = :entity_id
       AND matched_user_id = :candidate_user_id
       AND match_type      = :match_type
       AND status_id       = 1
""")

_INSERT_SQL = text("""
    INSERT INTO ecowise.match_result
        (project_id, matched_user_id, match_type,
         total_score, sector_score, geography_score,
         skills_score, funding_score, credibility_score,
         explanation_json, model_version)
    VALUES
        (:entity_id, :candidate_user_id, :match_type,
         :total_score, :sector_score, :geography_score,
         :skills_score, :funding_score, :credibility_score,
         :explanation_json, :model_version)
""")


def _to_db_row(entity_id: int, result: MatchResult) -> dict[str, Any]:
    s = result.score
    explanation = {
        "rationale":      s.rationale,
        "semantic_score": round(s.semantic_score, 2),
    }
    return {
        "entity_id":         entity_id,
        "candidate_user_id": result.candidate_user_id,
        "match_type":        s.match_type,
        "total_score":       round(s.total_score,       2),
        "sector_score":      round(s.sector_score,      2),
        "geography_score":   round(s.geography_score,   2),
        "skills_score":      round(s.skills_score,      2),
        "funding_score":     round(s.funding_score,     2),
        "credibility_score": round(s.credibility_score, 2),
        "explanation_json":  json.dumps(explanation),
        "model_version":     MODEL_VERSION,
    }


def _upsert(session: Session, entity_id: int, result: MatchResult) -> None:
    row = _to_db_row(entity_id, result)
    session.execute(_SOFT_DELETE_SQL, {
        "entity_id":         entity_id,
        "candidate_user_id": result.candidate_user_id,
        "match_type":        result.score.match_type,
    })
    session.execute(_INSERT_SQL, row)


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

def save_project_matches(
    project_id: int,
    volunteers:  list[MatchResult],
    ngo:         list[MatchResult],
    investors:   list[MatchResult],
    database_url: str,
) -> int:
    """Persist all project match results. Returns number of rows written."""
    all_results = volunteers + ngo + investors
    return _save(project_id, all_results, database_url)


def save_issue_matches(
    issue_id:    int,
    ngo:         list[MatchResult],
    volunteers:  list[MatchResult],
    database_url: str,
) -> int:
    """Persist all gov_issue match results. Returns number of rows written."""
    all_results = ngo + volunteers
    return _save(issue_id, all_results, database_url)


def _save(entity_id: int, results: list[MatchResult], database_url: str) -> int:
    if not results:
        return 0

    factory = _get_session_factory(database_url)
    session: Session = factory()
    try:
        for result in results:
            try:
                _upsert(session, entity_id, result)
            except Exception as exc:
                log.warning(
                    "Skipping result (user=%s, type=%s): %s",
                    result.candidate_user_id, result.score.match_type, exc,
                )
        session.commit()
        log.info("Saved %d match results for entity %d", len(results), entity_id)
        return len(results)
    except Exception as exc:
        session.rollback()
        log.error("DB write failed for entity %d: %s", entity_id, exc)
        raise
    finally:
        session.close()
