import { API_URL, apiFetch } from "./client";

type ApiError = { message?: string; error?: string };

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let msg = `Request failed with status ${res.status}`;
    try {
      const body = (await res.json()) as ApiError;
      if (body.error) msg = body.error;
      else if (body.message) msg = body.message;
    } catch { /* ignore */ }
    throw new Error(msg);
  }
  return (await res.json()) as T;
}

export type ProjectReportSummary = {
  id: number;
  title: string;
  country: string;
  stage_id: number;
  status_id: number;
};

export type GovernmentReportsResponse = {
  total_projects: number;
  active_projects: number;
  other_projects: number;
  projects: ProjectReportSummary[];
};

export async function getGovernmentReports(signal?: AbortSignal): Promise<GovernmentReportsResponse> {
  const res = await apiFetch(`${API_URL}/api/v1/government/reports`, { signal });
  return handleResponse<GovernmentReportsResponse>(res);
}
