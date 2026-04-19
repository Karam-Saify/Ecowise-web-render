import { API_URL, apiFetch } from "./client";

export type Project = {
  id: number;
  owner_user_id: number;
  title: string;
  summary: string;
  description: string;
  sector_id: number;
  stage_id: number;
  sustainability_category: string;
  target_geography: string;
  country: string;
  city: string;
  funding_needed_amount: string;
  funding_currency: string;
  implementation_needs: string;
  partnership_intent: string;
  expected_impact_metrics: string;
  readiness_score: string;
  credibility_score: string;
  status_id: number;
  published_at: string | null;
  created_on: string;
  updated_on: string;
};

type ApiError = { message?: string; error?: string };

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let msg = `Request failed with status ${res.status}`;
    try {
      const body = (await res.json()) as ApiError;
      if (body.error) msg = body.error;
      else if (body.message) msg = body.message;
    } catch {
      // ignore
    }
    throw new Error(msg);
  }
  return (await res.json()) as T;
}

/** GET /api/v1/projects — returns all active projects */
export async function listProjects(signal?: AbortSignal): Promise<Project[]> {
  const res = await apiFetch(`${API_URL}/api/v1/projects`, { signal });
  const data = await handleResponse<{ projects: Project[] }>(res);
  return data.projects ?? [];
}

/** POST /api/v1/projects/by_id — returns a single project */
export async function getProjectByID(projectId: number, signal?: AbortSignal): Promise<Project> {
  const res = await apiFetch(`${API_URL}/api/v1/projects/by_id`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ project_id: projectId }),
    signal
  });
  const data = await handleResponse<{ project: Project }>(res);
  return data.project;
}

export type ImpactEvidence = {
  id: number;
  project_id: number;
  title: string;
  description: string;
  evidence_type: string;
  file_url: string;
  issued_by: string;
  verified_status: string;
  created_on: string;
};

export type CollaborationRequest = {
  id: number;
  project_id: number;
  sender_user_id: number;
  receiver_user_id: number;
  request_type: string;
  message: string;
  request_status: string;
  created_on: string;
};

export type ProjectFundingInterest = {
  id: number;
  project_id: number;
  interested_user_id: number;
  amount_min: string;
  amount_max: string;
  currency_code: string;
  note: string;
  created_on: string;
};

export async function getProjectImpactEvidence(projectId: number, signal?: AbortSignal): Promise<ImpactEvidence[]> {
  const res = await apiFetch(`${API_URL}/api/v1/projects/evidence`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ project_id: projectId }),
    signal,
  });
  const data = await handleResponse<{ evidence: ImpactEvidence[] }>(res);
  return data.evidence ?? [];
}

export async function getProjectCollaborationRequests(projectId: number, signal?: AbortSignal): Promise<CollaborationRequest[]> {
  const res = await apiFetch(`${API_URL}/api/v1/projects/collaboration-requests`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ project_id: projectId }),
    signal,
  });
  const data = await handleResponse<{ requests: CollaborationRequest[] }>(res);
  return data.requests ?? [];
}

export async function getProjectFundingInterests(projectId: number, signal?: AbortSignal): Promise<ProjectFundingInterest[]> {
  const res = await apiFetch(`${API_URL}/api/v1/projects/funding-interests`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ project_id: projectId }),
    signal,
  });
  const data = await handleResponse<{ interests: ProjectFundingInterest[] }>(res);
  return data.interests ?? [];
}

export type SubmitEvidenceBody = {
  project_id: number;
  title: string;
  description?: string;
  evidence_type?: string;
  file_url?: string;
  issued_by?: string;
};

export async function submitImpactEvidence(body: SubmitEvidenceBody): Promise<{ id: number }> {
  const res = await apiFetch(`${API_URL}/api/v1/projects/evidence/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return handleResponse<{ id: number }>(res);
}
