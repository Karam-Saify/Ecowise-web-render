"""
loader.py — pull every entity the matching engine needs from Ecowise PostgreSQL.

One SQL query per entity type.  All column names here are the canonical names
the rest of the matching package depends on — do not rename them without
updating scorers.py and composers.py.

Entities produced:
  projects   — public active projects with their sector, stage, and required skills
  gov_issues — open government issues with their sector
  individuals — users open to collab/volunteer (availability_status ∈ {13, 14})
  organizations — active orgs with mission, capacity, and impact evidence count
"""

import logging
from dataclasses import dataclass

import pandas as pd
from sqlalchemy import create_engine, text

log = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Individual availability status ids (from TBDele/ecowise_postgres.sql seed)
# ---------------------------------------------------------------------------
# 12 = PREFER_NOT_TO_SAY  → not available
# 13 = OPEN_TO_COLLAB     → open to remote/hybrid collaboration
# 14 = OPEN_TO_VOLUNTEER  → actively looking to volunteer
# 15 = FOCUSED            → not available
AVAILABLE_STATUSES = (13, 14)


# ---------------------------------------------------------------------------
# SQL definitions
# ---------------------------------------------------------------------------

_PROJECTS_SQL = text("""
SELECT
    p.id                                                AS project_id,
    p.owner_user_id,
    p.title,
    COALESCE(p.summary,      '')                        AS summary,
    COALESCE(p.description,  '')                        AS description,
    COALESCE(ss.name,        '')                        AS sector,
    COALESCE(ps.code,        '')                        AS stage,
    COALESCE(p.country,      '')                        AS country,
    COALESCE(p.target_geography, '')                    AS target_geography,
    COALESCE(p.sustainability_category, '')             AS sustainability_category,
    COALESCE(p.implementation_needs,    '')             AS implementation_needs,
    COALESCE(p.partnership_intent,      '')             AS partnership_intent,
    COALESCE(p.expected_impact_metrics, '')             AS expected_impact_metrics,
    COALESCE(p.funding_needed_amount,   0)              AS funding_needed_amount,
    COALESCE(p.credibility_score,       0)              AS credibility_score,
    -- pipe-separated required skill names
    COALESCE(STRING_AGG(DISTINCT s.name, '|'), '')      AS required_skill_names,
    -- pipe-separated skill categories (sector proxy)
    COALESCE(STRING_AGG(DISTINCT s.category, '|'), '')  AS required_skill_categories
FROM ecowise.project p
JOIN  ecowise.sustainability_sector ss ON ss.id = p.sector_id
JOIN  ecowise.project_stage         ps ON ps.id = p.stage_id
LEFT JOIN ecowise.project_required_skill prs ON prs.project_id = p.id
LEFT JOIN ecowise.skill              s  ON s.id  = prs.skill_id
WHERE p.status_id   = 1
  AND p.is_private  = FALSE
GROUP BY p.id, ss.name, ps.code
ORDER BY p.created_on DESC
""")

_GOV_ISSUES_SQL = text("""
SELECT
    gi.id                                           AS issue_id,
    gi.government_user_id,
    gi.title,
    COALESCE(gi.summary,           '')              AS summary,
    COALESCE(gi.description,       '')              AS description,
    COALESCE(ss.name,              '')              AS sector,
    COALESCE(gi.country,           '')              AS country,
    COALESCE(gi.target_geography,  '')              AS target_geography,
    COALESCE(gi.expected_outcomes, '')              AS expected_outcomes,
    gi.urgency_level
FROM ecowise.government_issue gi
LEFT JOIN ecowise.sustainability_sector ss ON ss.id = gi.sector_id
WHERE gi.status_id = 1
  AND gi.selected_solution_id IS NULL          -- not yet solved
ORDER BY gi.created_on DESC
""")

_INDIVIDUALS_SQL = text("""
SELECT
    pu.id                                               AS user_id,
    ip.first_name || ' ' || ip.last_name               AS full_name,
    COALESCE(ip.country,   '')                          AS country,
    COALESCE(ip.city,      '')                          AS city,
    COALESCE(ip.headline,  '')                          AS headline,
    COALESCE(ip.bio,       '')                          AS bio,
    ip.availability_status,
    -- pipe-separated skill names
    COALESCE(STRING_AGG(DISTINCT s.name,     '|'), '')  AS skill_names,
    -- pipe-separated skill categories (used as sector proxy)
    COALESCE(STRING_AGG(DISTINCT s.category, '|'), '')  AS skill_categories
FROM ecowise.platform_user   pu
JOIN  ecowise.individual_profile ip ON ip.user_id = pu.id
LEFT JOIN ecowise.user_skill us ON us.user_id = pu.id
LEFT JOIN ecowise.skill      s  ON s.id = us.skill_id
WHERE pu.status_id            = 1
  AND ip.availability_status IN :statuses
GROUP BY pu.id, ip.first_name, ip.last_name, ip.country,
         ip.city, ip.headline, ip.bio, ip.availability_status
ORDER BY pu.created_on DESC
""")

_ORGANIZATIONS_SQL = text("""
SELECT
    pu.id                                               AS user_id,
    op.organization_name                                AS name,
    COALESCE(op.country,                 '')            AS country,
    COALESCE(op.city,                    '')            AS city,
    COALESCE(op.mission,                 '')            AS mission,
    COALESCE(op.organization_kind,       '')            AS organization_kind,
    COALESCE(op.implementation_capacity, '')            AS implementation_capacity,
    op.verification_status,
    -- count of verified impact evidence (credibility signal)
    COUNT(DISTINCT ie.id) FILTER (
        WHERE ie.verified_status = 'VERIFIED' AND ie.status_id = 1
    )                                                   AS verified_evidence_count,
    -- skill categories as sector proxy
    COALESCE(STRING_AGG(DISTINCT s.category, '|'), '')  AS skill_categories
FROM ecowise.platform_user   pu
JOIN  ecowise.organization_profile op ON op.user_id = pu.id
LEFT JOIN ecowise.impact_evidence  ie ON ie.organization_user_id = pu.id
LEFT JOIN ecowise.user_skill       us ON us.user_id = pu.id
LEFT JOIN ecowise.skill            s  ON s.id = us.skill_id
WHERE pu.status_id = 1
GROUP BY pu.id, op.organization_name, op.country, op.city,
         op.mission, op.organization_kind, op.implementation_capacity,
         op.verification_status
ORDER BY pu.created_on DESC
""")


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

@dataclass
class EcowiseDataset:
    projects:       pd.DataFrame
    gov_issues:     pd.DataFrame
    individuals:    pd.DataFrame
    organizations:  pd.DataFrame


def load_all(database_url: str) -> EcowiseDataset:
    """
    Pull all entities from Ecowise PostgreSQL in a single connection.
    Returns an EcowiseDataset with one DataFrame per entity type.
    """
    engine = _make_engine(database_url)
    with engine.connect() as conn:
        log.info("Loading projects …")
        projects = pd.read_sql(_PROJECTS_SQL, conn)

        log.info("Loading government issues …")
        gov_issues = pd.read_sql(_GOV_ISSUES_SQL, conn)

        log.info("Loading individuals …")
        individuals = pd.read_sql(
            _INDIVIDUALS_SQL,
            conn,
            params={"statuses": AVAILABLE_STATUSES},
        )

        log.info("Loading organizations …")
        organizations = pd.read_sql(_ORGANIZATIONS_SQL, conn)

    log.info(
        "Loaded: %d projects, %d gov_issues, %d individuals, %d organizations",
        len(projects), len(gov_issues), len(individuals), len(organizations),
    )
    return EcowiseDataset(
        projects=projects,
        gov_issues=gov_issues,
        individuals=individuals,
        organizations=organizations,
    )


def _make_engine(url: str):
    if url.startswith("postgres://"):
        url = url.replace("postgres://", "postgresql+psycopg://", 1)
    elif url.startswith("postgresql://") and "+psycopg" not in url:
        url = url.replace("postgresql://", "postgresql+psycopg://", 1)
    return create_engine(url, pool_pre_ping=True)
