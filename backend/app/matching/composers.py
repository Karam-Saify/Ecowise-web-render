"""
composers.py — build semantically rich text strings from entity rows.

These strings are what gets embedded by the model.  The richer and more
consistent the text, the better the cosine similarity will be.

All functions accept a pandas Series (one row) and return a plain string.
"""

import pandas as pd


def _join(value, sep: str = ", ") -> str:
    """Turn a pipe-separated string or list into a readable phrase."""
    if isinstance(value, list):
        tokens = value
    elif isinstance(value, str):
        tokens = [t.strip() for t in value.split("|") if t.strip()]
    else:
        return ""
    return sep.join(t.replace("_", " ") for t in tokens if t)


def _field(label: str, value) -> str:
    text = str(value).strip() if value is not None else ""
    return f"{label}: {text}" if text else ""


# ---------------------------------------------------------------------------
# Project
# ---------------------------------------------------------------------------
def compose_project(row: pd.Series) -> str:
    """
    Composes a project into a single embedding text.
    Covers: sector, geography, skills needed, stage, description.
    """
    parts = [
        _field("Project", row.get("title", "")),
        _field("Sector", row.get("sector", "")),
        _field("Stage", row.get("stage", "")),
        _field("Country", row.get("country", "")),
        _field("Region", row.get("target_geography", "")),
        _field("Sustainability category", row.get("sustainability_category", "")),
        _field("Skills needed", _join(row.get("required_skill_names", ""))),
        _field("Skill categories needed", _join(row.get("required_skill_categories", ""))),
        _field("Implementation needs", row.get("implementation_needs", "")),
        _field("Partnership intent", row.get("partnership_intent", "")),
        _field("Expected impact", row.get("expected_impact_metrics", "")),
        _field("Summary", row.get("summary", "")),
        _field("Description", row.get("description", "")),
    ]
    return " | ".join(p for p in parts if p)


# ---------------------------------------------------------------------------
# Government Issue
# ---------------------------------------------------------------------------
def compose_gov_issue(row: pd.Series) -> str:
    """
    Composes a government issue for embedding.
    Covers: sector, geography, problem, expected outcomes.
    """
    parts = [
        _field("Government Issue", row.get("title", "")),
        _field("Sector", row.get("sector", "")),
        _field("Country", row.get("country", "")),
        _field("Region", row.get("target_geography", "")),
        _field("Expected outcomes", row.get("expected_outcomes", "")),
        _field("Summary", row.get("summary", "")),
        _field("Description", row.get("description", "")),
    ]
    return " | ".join(p for p in parts if p)


# ---------------------------------------------------------------------------
# Individual (volunteer / contributor)
# ---------------------------------------------------------------------------
def compose_individual(row: pd.Series) -> str:
    """
    Composes an individual profile for embedding.
    Covers: skills, bio, location, sector interests.
    """
    parts = [
        _field("Name", row.get("full_name", "")),
        _field("Headline", row.get("headline", "")),
        _field("Country", row.get("country", "")),
        _field("City", row.get("city", "")),
        _field("Skills", _join(row.get("skill_names", ""))),
        _field("Skill categories", _join(row.get("skill_categories", ""))),
        _field("Bio", row.get("bio", "")),
    ]
    return " | ".join(p for p in parts if p)


# ---------------------------------------------------------------------------
# Organization (NGO / investor)
# ---------------------------------------------------------------------------
def compose_organization(row: pd.Series) -> str:
    """
    Composes an organization profile for embedding.
    Covers: mission, capacity, kind, geography, sector areas.
    """
    parts = [
        _field("Organization", row.get("name", "")),
        _field("Kind", row.get("organization_kind", "")),
        _field("Country", row.get("country", "")),
        _field("City", row.get("city", "")),
        _field("Mission", row.get("mission", "")),
        _field("Implementation capacity", row.get("implementation_capacity", "")),
        _field("Sector areas", _join(row.get("skill_categories", ""))),
    ]
    return " | ".join(p for p in parts if p)


# ---------------------------------------------------------------------------
# DataFrame-level helpers used by the engine
# ---------------------------------------------------------------------------
def add_text_column(df: pd.DataFrame, entity: str) -> pd.DataFrame:
    """
    Add a `_text` column to a DataFrame in-place by composing each row.
    `entity` must be one of: project, gov_issue, individual, organization.
    """
    composers = {
        "project":      compose_project,
        "gov_issue":    compose_gov_issue,
        "individual":   compose_individual,
        "organization": compose_organization,
    }
    fn = composers.get(entity)
    if fn is None:
        raise ValueError(f"Unknown entity type: {entity!r}")
    df["_text"] = df.apply(fn, axis=1)
    return df
