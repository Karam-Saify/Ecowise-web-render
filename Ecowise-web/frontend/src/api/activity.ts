import { API_URL, apiFetch } from "./client";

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

export type ActivityItem = {
  id: number;
  category: "issue" | "proposal" | "project";
  event_type: string;
  text: string;
  created_on: string;
};

export type ActivityResponse = {
  items: ActivityItem[];
};

export async function getActivity(limit = 20, signal?: AbortSignal): Promise<ActivityItem[]> {
  const res = await apiFetch(`${API_URL}/api/v1/activity?limit=${limit}`, { signal });
  const data = await handleResponse<ActivityResponse>(res);
  return data.items;
}
