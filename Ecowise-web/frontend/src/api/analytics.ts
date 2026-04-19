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

export type AnalyticsData = Record<string, unknown>;

export async function getAnalyticsOverview(signal?: AbortSignal): Promise<AnalyticsData> {
  const res = await apiFetch(`${API_URL}/api/v1/intelligence/analytics/overview`, { signal });
  const data = await handleResponse<{ data: AnalyticsData }>(res);
  return data.data ?? {};
}

export async function getAnalyticsEntities(signal?: AbortSignal): Promise<AnalyticsData> {
  const res = await apiFetch(`${API_URL}/api/v1/intelligence/analytics/entities`, { signal });
  const data = await handleResponse<{ data: AnalyticsData }>(res);
  return data.data ?? {};
}

export async function getAnalyticsClusters(signal?: AbortSignal): Promise<AnalyticsData> {
  const res = await apiFetch(`${API_URL}/api/v1/intelligence/analytics/clusters`, { signal });
  const data = await handleResponse<{ data: AnalyticsData }>(res);
  return data.data ?? {};
}
