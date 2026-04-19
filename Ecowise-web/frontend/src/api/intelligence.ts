import { API_URL, apiFetch } from "./client";

type ApiError = {
  message?: string;
  error?: string;
};

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let msg = `Request failed with status ${res.status}`;
    try {
      const body = (await res.json()) as ApiError;
      if (body.error) msg = body.error;
      else if (body.message) msg = body.message;
    } catch {
      // ignore parse failures
    }
    throw new Error(msg);
  }
  return (await res.json()) as T;
}

export type IntelligenceProject = {
  project_id: string;
  project_title: string;
  country?: string;
  sector?: string;
  stage?: string;
  archetype?: string;
  sdg_alignment?: string;
};

export type ReadinessResponse = {
  total_score: number;
  sub_scores: Record<string, number>;
  risk_flags: string[];
  missing_criticals: string[];
  improvement_plan: string;
  blockers: string[];
  improvement_suggestions: string[];
  context_signals?: Record<string, number>;
};

export type MatchResult = {
  id: string;
  name: string;
  total_score: number;
  rationale: string;
  factor_contributions?: Record<string, number>;
  improvement?: string;
};

export type GrantResult = {
  id: string;
  title: string;
  relevance_score: number;
  semantic_confidence: number;
  rationale: string;
  funder?: string;
  application_complexity?: string;
};

export async function listIntelligenceProjects(signal?: AbortSignal): Promise<IntelligenceProject[]> {
  const res = await apiFetch(`${API_URL}/api/v1/intelligence/projects`, { signal });
  const data = await handleResponse<{ projects: IntelligenceProject[] }>(res);
  return data.projects ?? [];
}

export async function getProjectReadiness(project_id: string): Promise<ReadinessResponse> {
  const res = await apiFetch(`${API_URL}/api/v1/intelligence/readiness`, {
    method: "POST",
    body: JSON.stringify({ project_id })
  });
  return handleResponse<ReadinessResponse>(res);
}

export async function getInvestorMatches(project_id: string, top_k = 5): Promise<MatchResult[]> {
  const res = await apiFetch(`${API_URL}/api/v1/intelligence/matches/investors`, {
    method: "POST",
    body: JSON.stringify({ project_id, top_k })
  });
  const data = await handleResponse<{ matches: MatchResult[] }>(res);
  return data.matches ?? [];
}

export async function getGrantMatches(project_id: string, top_k = 5): Promise<GrantResult[]> {
  const res = await apiFetch(`${API_URL}/api/v1/intelligence/matches/grants`, {
    method: "POST",
    body: JSON.stringify({ project_id, top_k })
  });
  const data = await handleResponse<{ results: GrantResult[] }>(res);
  return data.results ?? [];
}

export async function getContributorMatches(project_id: string, top_k = 5): Promise<MatchResult[]> {
  const res = await apiFetch(`${API_URL}/api/v1/intelligence/matches/contributors`, {
    method: "POST",
    body: JSON.stringify({ project_id, top_k })
  });
  const data = await handleResponse<{ matches: MatchResult[] }>(res);
  return data.matches ?? [];
}
