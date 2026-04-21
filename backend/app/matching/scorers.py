"""
scorers.py — pure scoring functions for every match type.

Each scorer receives:
  - query:     dict (one project or gov_issue row)
  - candidate: dict (one individual or organization row)
  - sem_sim:   float  cosine similarity [0,1] from the embedder

Returns a MatchScore dataclass with all sub-scores filled in and
a human-readable rationale list.

Match types and their DB `match_type` string:
  project_volunteer    — project ↔ individual  (skills, geography, availability)
  project_ngo          — project ↔ organization (mission, sector, geography, credibility)
  project_investor     — project ↔ organization (funding, sector, credibility)
  gov_issue_ngo        — gov_issue ↔ organization (mission, sector, geography, credibility)
  gov_issue_volunteer  — gov_issue ↔ individual  (skills, geography, availability)
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field


# ---------------------------------------------------------------------------
# Score container
# ---------------------------------------------------------------------------

@dataclass
class MatchScore:
    match_type:       str
    total_score:      float = 0.0
    sector_score:     float = 0.0
    geography_score:  float = 0.0
    skills_score:     float = 0.0
    funding_score:    float = 0.0
    credibility_score: float = 0.0
    semantic_score:   float = 0.0
    rationale:        list[str] = field(default_factory=list)

    def to_dict(self) -> dict:
        return {
            "match_type":        self.match_type,
            "total_score":       round(self.total_score, 2),
            "sector_score":      round(self.sector_score, 2),
            "geography_score":   round(self.geography_score, 2),
            "skills_score":      round(self.skills_score, 2),
            "funding_score":     round(self.funding_score, 2),
            "credibility_score": round(self.credibility_score, 2),
            "semantic_score":    round(self.semantic_score, 2),
            "rationale":         self.rationale,
        }


# ---------------------------------------------------------------------------
# Shared helpers
# ---------------------------------------------------------------------------

def _tokens(value) -> set[str]:
    """Normalise a pipe-separated string or list into a lowercase token set."""
    if isinstance(value, list):
        raw = value
    elif isinstance(value, str):
        raw = [t.strip() for t in re.split(r"[|,;]+", value) if t.strip()]
    else:
        return set()
    return {re.sub(r"[^a-z0-9]+", "_", t.lower()).strip("_") for t in raw if t}


def _overlap(a, b) -> float:
    """Jaccard-style overlap: |intersection| / min(|A|, |B|)."""
    sa, sb = _tokens(a), _tokens(b)
    if not sa or not sb:
        return 0.0
    return len(sa & sb) / min(len(sa), len(sb))


def _geo_score(query_country: str, candidate_country: str, remote_ok: bool = False) -> float:
    """
    Returns 1.0 for same country, 0.5 for same world-region (rough), 0.3 if
    remote_ok is True but different country, 0.0 otherwise.
    """
    qc = str(query_country).strip().lower()
    cc = str(candidate_country).strip().lower()
    if not qc or not cc:
        return 0.3 if remote_ok else 0.0
    if qc == cc:
        return 1.0
    if _same_region(qc, cc):
        return 0.6
    return 0.3 if remote_ok else 0.0


# Rough region buckets keyed by lowercase country name / ISO2
_REGIONS: dict[str, str] = {
    # MENA
    "lebanon": "mena", "lb": "mena", "jordan": "mena", "jo": "mena",
    "syria": "mena", "sy": "mena", "palestine": "mena", "ps": "mena",
    "egypt": "mena", "eg": "mena", "iraq": "mena", "iq": "mena",
    "saudi arabia": "mena", "sa": "mena", "uae": "mena", "ae": "mena",
    "morocco": "mena", "ma": "mena", "tunisia": "mena", "tn": "mena",
    # East Africa
    "kenya": "east_africa", "ke": "east_africa",
    "tanzania": "east_africa", "tz": "east_africa",
    "uganda": "east_africa", "ug": "east_africa",
    "ethiopia": "east_africa", "et": "east_africa",
    "rwanda": "east_africa", "rw": "east_africa",
    # West Africa
    "nigeria": "west_africa", "ng": "west_africa",
    "ghana": "west_africa", "gh": "west_africa",
    "senegal": "west_africa", "sn": "west_africa",
    # Europe
    "germany": "europe", "de": "europe", "france": "europe", "fr": "europe",
    "uk": "europe", "gb": "europe", "netherlands": "europe", "nl": "europe",
    "sweden": "europe", "se": "europe", "norway": "europe", "no": "europe",
}


def _same_region(a: str, b: str) -> bool:
    ra = _REGIONS.get(a)
    rb = _REGIONS.get(b)
    return bool(ra and rb and ra == rb)


# ---------------------------------------------------------------------------
# Availability credibility (individuals)
# ---------------------------------------------------------------------------
# status 14 = OPEN_TO_VOLUNTEER  → fully available, high credibility
# status 13 = OPEN_TO_COLLAB     → available for collaboration, medium
_AVAILABILITY_SCORE = {14: 1.0, 13: 0.7}


def _individual_credibility(availability_status) -> float:
    try:
        return _AVAILABILITY_SCORE.get(int(availability_status), 0.5)
    except (TypeError, ValueError):
        return 0.5


# ---------------------------------------------------------------------------
# Organisation credibility
# ---------------------------------------------------------------------------
# verification_status: 1=ACTIVE(unverified), 2=PENDING_APPROVAL, 3=SUBMITTED(verified)
def _org_credibility(verification_status, verified_evidence_count) -> float:
    base = {1: 0.4, 2: 0.6, 3: 0.9}.get(int(verification_status or 1), 0.4)
    # Each verified impact evidence document adds 5 points, capped at +30
    evidence_bonus = min(int(verified_evidence_count or 0) * 0.05, 0.30)
    return min(base + evidence_bonus, 1.0)


# ---------------------------------------------------------------------------
# 1. project ↔ individual  (volunteer / contributor)
# ---------------------------------------------------------------------------
#
# Weights (sum = 1.0):
#   skills_overlap   0.40  — do they have the skills the project needs?
#   semantic_cosine  0.20  — do their profile/bio align with the project theme?
#   geography        0.15  — same country or remote-friendly?
#   sector_fit       0.10  — do their skill categories match the project sector?
#   availability     0.10  — are they actively looking to volunteer?
#   credibility      0.05  — account completeness signal
#
def score_project_volunteer(query: dict, candidate: dict, sem_sim: float) -> MatchScore:
    skills   = _overlap(query.get("required_skill_names", ""),
                        candidate.get("skill_names", ""))
    sector   = _overlap(query.get("sector", "") + "|" + query.get("required_skill_categories", ""),
                        candidate.get("skill_categories", ""))
    geo      = _geo_score(query.get("country", ""), candidate.get("country", ""), remote_ok=True)
    avail    = _individual_credibility(candidate.get("availability_status"))
    cred     = avail  # same signal, kept separate for DB columns

    total = (
        skills  * 0.40
        + sem_sim * 0.20
        + geo     * 0.15
        + sector  * 0.10
        + avail   * 0.10
        + cred    * 0.05
    ) * 100

    rationale = []
    if skills  >= 0.5:  rationale.append("Strong skill coverage")
    if skills  >= 0.8:  rationale.append("Excellent skill match")
    if geo     == 1.0:  rationale.append("Same-country fit")
    elif geo   >= 0.3:  rationale.append("Remote collaboration possible")
    if sector  >= 0.5:  rationale.append("Sector background aligned")
    if sem_sim >= 0.7:  rationale.append("Strong thematic alignment")
    if avail   == 1.0:  rationale.append("Actively volunteering")

    return MatchScore(
        match_type       = "project_volunteer",
        total_score      = total,
        sector_score     = sector * 100,
        geography_score  = geo    * 100,
        skills_score     = skills * 100,
        funding_score    = 0.0,
        credibility_score= cred   * 100,
        semantic_score   = sem_sim * 100,
        rationale        = rationale or ["Partial match"],
    )


# ---------------------------------------------------------------------------
# 2. project ↔ organization  (NGO implementer)
# ---------------------------------------------------------------------------
#
# Weights:
#   semantic_cosine  0.30  — mission alignment with project description
#   sector_fit       0.25  — sector category overlap
#   geography        0.20  — same country / region
#   credibility      0.25  — verification + impact evidence
#
def score_project_ngo(query: dict, candidate: dict, sem_sim: float) -> MatchScore:
    sector = _overlap(
        query.get("sector", "") + "|" + query.get("sustainability_category", ""),
        candidate.get("skill_categories", "") + "|" + candidate.get("organization_kind", ""),
    )
    geo   = _geo_score(query.get("country", ""), candidate.get("country", ""), remote_ok=False)
    cred  = _org_credibility(candidate.get("verification_status"),
                             candidate.get("verified_evidence_count"))

    total = (
        sem_sim * 0.30
        + sector  * 0.25
        + geo     * 0.20
        + cred    * 0.25
    ) * 100

    rationale = []
    if sem_sim >= 0.6: rationale.append("Mission closely aligned with project")
    if sector  >= 0.5: rationale.append("Relevant sector expertise")
    if geo     == 1.0: rationale.append("Same-country implementation capacity")
    elif geo   >= 0.6: rationale.append("Regional presence")
    if cred    >= 0.8: rationale.append("Verified and credible organisation")
    elif cred  >= 0.6: rationale.append("Verification in progress")

    return MatchScore(
        match_type       = "project_ngo",
        total_score      = total,
        sector_score     = sector   * 100,
        geography_score  = geo      * 100,
        skills_score     = 0.0,
        funding_score    = 0.0,
        credibility_score= cred     * 100,
        semantic_score   = sem_sim  * 100,
        rationale        = rationale or ["Potential implementation partner"],
    )


# ---------------------------------------------------------------------------
# 3. project ↔ organization  (investor / funder)
# ---------------------------------------------------------------------------
#
# Weights:
#   sector_fit       0.25  — sector alignment
#   funding_fit      0.20  — funding range overlap
#   semantic_cosine  0.20  — thematic alignment
#   credibility      0.20  — org credibility
#   geography        0.15  — geographic relevance
#
def score_project_investor(query: dict, candidate: dict, sem_sim: float) -> MatchScore:
    sector = _overlap(
        query.get("sector", "") + "|" + query.get("sustainability_category", ""),
        candidate.get("skill_categories", "") + "|" + candidate.get("organization_kind", ""),
    )
    geo   = _geo_score(query.get("country", ""), candidate.get("country", ""), remote_ok=True)
    cred  = _org_credibility(candidate.get("verification_status"),
                             candidate.get("verified_evidence_count"))

    # Funding fit: organisations listed as investors don't have ticket_min/max in the schema.
    # We use the project credibility_score as a proxy for whether the project is fundable.
    # Projects with credibility_score ≥ 50 get a positive funding fit signal.
    proj_cred = float(query.get("credibility_score") or 0)
    funding   = min(proj_cred / 100.0, 1.0)

    total = (
        sector  * 0.25
        + funding * 0.20
        + sem_sim * 0.20
        + cred    * 0.20
        + geo     * 0.15
    ) * 100

    rationale = []
    if sector  >= 0.5: rationale.append("Sector investment alignment")
    if sem_sim >= 0.6: rationale.append("Thematic fit with investor profile")
    if funding >= 0.7: rationale.append("Project shows funding readiness")
    if cred    >= 0.8: rationale.append("Credible investor organisation")
    if geo     >= 0.6: rationale.append("Geographic investment relevance")

    return MatchScore(
        match_type       = "project_investor",
        total_score      = total,
        sector_score     = sector   * 100,
        geography_score  = geo      * 100,
        skills_score     = 0.0,
        funding_score    = funding  * 100,
        credibility_score= cred     * 100,
        semantic_score   = sem_sim  * 100,
        rationale        = rationale or ["Potential investor interest"],
    )


# ---------------------------------------------------------------------------
# 4. gov_issue ↔ organization  (NGO solving a government problem)
# ---------------------------------------------------------------------------
#
# Weights:
#   semantic_cosine  0.35  — issue description vs org mission
#   sector_fit       0.25  — sector alignment
#   geography        0.25  — country match (issues are local)
#   credibility      0.15  — org credibility
#
def score_gov_issue_ngo(query: dict, candidate: dict, sem_sim: float) -> MatchScore:
    sector = _overlap(
        query.get("sector", ""),
        candidate.get("skill_categories", "") + "|" + candidate.get("organization_kind", ""),
    )
    geo   = _geo_score(query.get("country", ""), candidate.get("country", ""), remote_ok=False)
    cred  = _org_credibility(candidate.get("verification_status"),
                             candidate.get("verified_evidence_count"))

    total = (
        sem_sim * 0.35
        + sector  * 0.25
        + geo     * 0.25
        + cred    * 0.15
    ) * 100

    rationale = []
    if sem_sim >= 0.6: rationale.append("Mission directly addresses the issue")
    if sector  >= 0.5: rationale.append("Relevant sector expertise")
    if geo     == 1.0: rationale.append("In-country implementation capacity")
    if cred    >= 0.8: rationale.append("Verified organisation")

    return MatchScore(
        match_type       = "gov_issue_ngo",
        total_score      = total,
        sector_score     = sector   * 100,
        geography_score  = geo      * 100,
        skills_score     = 0.0,
        funding_score    = 0.0,
        credibility_score= cred     * 100,
        semantic_score   = sem_sim  * 100,
        rationale        = rationale or ["Potential issue solver"],
    )


# ---------------------------------------------------------------------------
# 5. gov_issue ↔ individual  (volunteer contributor to an issue)
# ---------------------------------------------------------------------------
#
# Weights:
#   skills_overlap   0.40  — individual skills vs issue domain
#   semantic_cosine  0.25  — thematic alignment
#   geography        0.15  — prefer same country (issues are local)
#   sector_fit       0.10  — skill categories vs issue sector
#   availability     0.10  — open to volunteer
#
def score_gov_issue_volunteer(query: dict, candidate: dict, sem_sim: float) -> MatchScore:
    # Issues don't have required_skill_names, so we use the sector as a proxy
    skills  = _overlap(query.get("sector", ""), candidate.get("skill_categories", ""))
    sector  = skills  # same computation, stored in both columns for clarity
    geo     = _geo_score(query.get("country", ""), candidate.get("country", ""), remote_ok=True)
    avail   = _individual_credibility(candidate.get("availability_status"))

    total = (
        skills  * 0.40
        + sem_sim * 0.25
        + geo     * 0.15
        + sector  * 0.10
        + avail   * 0.10
    ) * 100

    rationale = []
    if skills  >= 0.5: rationale.append("Skills match issue domain")
    if sem_sim >= 0.6: rationale.append("Profile aligns with issue context")
    if geo     == 1.0: rationale.append("Same-country contributor")
    if avail   == 1.0: rationale.append("Actively looking to volunteer")

    return MatchScore(
        match_type       = "gov_issue_volunteer",
        total_score      = total,
        sector_score     = sector   * 100,
        geography_score  = geo      * 100,
        skills_score     = skills   * 100,
        funding_score    = 0.0,
        credibility_score= avail    * 100,
        semantic_score   = sem_sim  * 100,
        rationale        = rationale or ["Potential contributor"],
    )
