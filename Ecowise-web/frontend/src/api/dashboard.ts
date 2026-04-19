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

export type DashboardStat = { label: string; value: number };

export type DashboardStatsResponse = {
  user_type: string;
  stats: DashboardStat[];
};

export async function getDashboardStats(signal?: AbortSignal): Promise<DashboardStatsResponse> {
  const res = await apiFetch(`${API_URL}/api/v1/dashboard/stats`, { signal });
  return handleResponse<DashboardStatsResponse>(res);
}
