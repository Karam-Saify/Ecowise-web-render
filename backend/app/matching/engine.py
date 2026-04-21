"""
engine.py — MatchingEngine: the single object the API calls.

Lifecycle:
  1. engine.load(database_url)          — pull entities from DB, embed them
  2. engine.match_project(project_id)   — returns ranked MatchResult lists
  3. engine.match_gov_issue(issue_id)   — returns ranked MatchResult lists

The engine is designed to be loaded once at startup (lazy embedding model)
and queried many times without re-hitting the DB.

Reload when data changes:
  engine.reload(database_url)           — hot-swaps all DataFrames + vectors
"""

from __future__ import annotations

import logging
from dataclasses import dataclass

import numpy as np
import pandas as pd

from .composers import add_text_column
from .embedder  import Embedder
from .loader    import EcowiseDataset, load_all
from .scorers   import (
    MatchScore,
    score_gov_issue_ngo,
    score_gov_issue_volunteer,
    score_project_investor,
    score_project_ngo,
    score_project_volunteer,
)

log = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# Result container
# ---------------------------------------------------------------------------

@dataclass
class MatchResult:
    """One ranked match between a query entity and a candidate user."""
    candidate_user_id: int
    candidate_name:    str
    score:             MatchScore

    def to_dict(self) -> dict:
        return {
            "candidate_user_id": self.candidate_user_id,
            "candidate_name":    self.candidate_name,
            **self.score.to_dict(),
        }


# ---------------------------------------------------------------------------
# Engine
# ---------------------------------------------------------------------------

class MatchingEngine:
    """
    Holds in-memory DataFrames and embedding matrices for all entity types.
    Thread-safe for reads (pandas DataFrames are immutable once assigned).
    """

    def __init__(self):
        self._embedder = Embedder()
        self._loaded   = False

        # DataFrames with a `_text` column added
        self._projects:      pd.DataFrame = pd.DataFrame()
        self._gov_issues:    pd.DataFrame = pd.DataFrame()
        self._individuals:   pd.DataFrame = pd.DataFrame()
        self._organizations: pd.DataFrame = pd.DataFrame()

        # Embedding matrices — shape (n_rows, embedding_dim)
        self._proj_embs:  np.ndarray = np.array([])
        self._issue_embs: np.ndarray = np.array([])
        self._indiv_embs: np.ndarray = np.array([])
        self._org_embs:   np.ndarray = np.array([])

    # ------------------------------------------------------------------
    # Load / reload
    # ------------------------------------------------------------------

    def load(self, database_url: str) -> None:
        """Pull all entities from DB, compose text, build embeddings."""
        log.info("MatchingEngine: loading from DB …")
        dataset = load_all(database_url)
        self._rebuild(dataset)
        self._loaded = True
        log.info("MatchingEngine: ready.")

    def reload(self, database_url: str) -> None:
        """Hot-swap the in-memory state. Safe to call while serving traffic."""
        log.info("MatchingEngine: reloading …")
        dataset = load_all(database_url)
        self._rebuild(dataset)
        log.info("MatchingEngine: reload complete.")

    def _rebuild(self, dataset: EcowiseDataset) -> None:
        self._projects      = self._prep(dataset.projects,      "project")
        self._gov_issues    = self._prep(dataset.gov_issues,    "gov_issue")
        self._individuals   = self._prep(dataset.individuals,   "individual")
        self._organizations = self._prep(dataset.organizations, "organization")

        self._proj_embs  = self._embed(self._projects)
        self._issue_embs = self._embed(self._gov_issues)
        self._indiv_embs = self._embed(self._individuals)
        self._org_embs   = self._embed(self._organizations)

    def _prep(self, df: pd.DataFrame, entity: str) -> pd.DataFrame:
        if df.empty:
            return df
        df = df.reset_index(drop=True)  # ensure positional indices match embedding rows
        return add_text_column(df.copy(), entity)

    def _embed(self, df: pd.DataFrame) -> np.ndarray:
        if df.empty or "_text" not in df.columns:
            return np.zeros((0, 0), dtype=np.float32)
        texts = df["_text"].fillna("").tolist()
        return self._embedder.encode(texts)

    # ------------------------------------------------------------------
    # Internal: cosine scores for a query text vs a candidate matrix
    # ------------------------------------------------------------------

    def _cosine(self, query_text: str, matrix: np.ndarray) -> np.ndarray:
        if matrix.size == 0:
            return np.zeros(len(matrix), dtype=np.float32)
        return self._embedder.cosine_scores(query_text, matrix)

    # ------------------------------------------------------------------
    # Project matching
    # ------------------------------------------------------------------

    def match_project(
        self,
        project_id: int,
        top_k: int = 10,
    ) -> dict[str, list[MatchResult]]:
        """
        Returns:
          {
            "volunteers": [MatchResult, …],   # individuals
            "ngo":        [MatchResult, …],   # orgs as implementers
            "investors":  [MatchResult, …],   # orgs as funders
          }
        """
        if not self._loaded:
            raise RuntimeError("MatchingEngine not loaded. Call engine.load(database_url) first.")

        project = self._find_project(project_id)
        if project is None:
            return {"volunteers": [], "ngo": [], "investors": []}

        query_text = project.get("_text", "")

        # Cosine scores against all candidates (positional, matches DataFrame index)
        indiv_sims = self._cosine(query_text, self._indiv_embs)
        org_sims   = self._cosine(query_text, self._org_embs)

        volunteers = self._rank(
            query=project,
            candidates=self._individuals,
            sims=indiv_sims,
            scorer=score_project_volunteer,
            id_col="user_id",
            name_col="full_name",
            top_k=top_k,
        )
        ngo = self._rank(
            query=project,
            candidates=self._organizations,
            sims=org_sims,
            scorer=score_project_ngo,
            id_col="user_id",
            name_col="name",
            top_k=top_k,
        )
        investors = self._rank(
            query=project,
            candidates=self._organizations,
            sims=org_sims,
            scorer=score_project_investor,
            id_col="user_id",
            name_col="name",
            top_k=top_k,
        )
        return {"volunteers": volunteers, "ngo": ngo, "investors": investors}

    # ------------------------------------------------------------------
    # Government issue matching
    # ------------------------------------------------------------------

    def match_gov_issue(
        self,
        issue_id: int,
        top_k: int = 10,
    ) -> dict[str, list[MatchResult]]:
        """
        Returns:
          {
            "ngo":        [MatchResult, …],
            "volunteers": [MatchResult, …],
          }
        """
        if not self._loaded:
            raise RuntimeError("MatchingEngine not loaded. Call engine.load(database_url) first.")

        issue = self._find_issue(issue_id)
        if issue is None:
            return {"ngo": [], "volunteers": []}

        query_text = issue.get("_text", "")
        indiv_sims = self._cosine(query_text, self._indiv_embs)
        org_sims   = self._cosine(query_text, self._org_embs)

        ngo = self._rank(
            query=issue,
            candidates=self._organizations,
            sims=org_sims,
            scorer=score_gov_issue_ngo,
            id_col="user_id",
            name_col="name",
            top_k=top_k,
        )
        volunteers = self._rank(
            query=issue,
            candidates=self._individuals,
            sims=indiv_sims,
            scorer=score_gov_issue_volunteer,
            id_col="user_id",
            name_col="full_name",
            top_k=top_k,
        )
        return {"ngo": ngo, "volunteers": volunteers}

    # ------------------------------------------------------------------
    # Generic ranked scoring loop
    # ------------------------------------------------------------------

    def _rank(
        self,
        query: dict,
        candidates: pd.DataFrame,
        sims: np.ndarray,
        scorer,
        id_col: str,
        name_col: str,
        top_k: int,
    ) -> list[MatchResult]:
        if candidates.empty:
            return []

        results: list[MatchResult] = []
        for pos, (_, row) in enumerate(candidates.iterrows()):
            candidate = row.to_dict()
            # positional index is safe because we reset_index(drop=True) in _prep
            sem_sim = float(sims[pos]) if pos < len(sims) else 0.0
            score   = scorer(query, candidate, sem_sim)

            results.append(MatchResult(
                candidate_user_id = int(candidate.get(id_col, 0)),
                candidate_name    = str(candidate.get(name_col, "")),
                score             = score,
            ))

        results.sort(key=lambda r: r.score.total_score, reverse=True)
        return results[:top_k]

    # ------------------------------------------------------------------
    # Lookup helpers
    # ------------------------------------------------------------------

    def _find_project(self, project_id: int) -> dict | None:
        if self._projects.empty:
            return None
        mask = self._projects["project_id"] == project_id
        rows = self._projects[mask]
        return rows.iloc[0].to_dict() if not rows.empty else None

    def _find_issue(self, issue_id: int) -> dict | None:
        if self._gov_issues.empty:
            return None
        mask = self._gov_issues["issue_id"] == issue_id
        rows = self._gov_issues[mask]
        return rows.iloc[0].to_dict() if not rows.empty else None

    # ------------------------------------------------------------------
    # Status
    # ------------------------------------------------------------------

    @property
    def is_loaded(self) -> bool:
        return self._loaded

    def stats(self) -> dict:
        return {
            "loaded":        self._loaded,
            "projects":      len(self._projects),
            "gov_issues":    len(self._gov_issues),
            "individuals":   len(self._individuals),
            "organizations": len(self._organizations),
        }


# ---------------------------------------------------------------------------
# Module-level singleton — imported by router.py
# ---------------------------------------------------------------------------
engine = MatchingEngine()
