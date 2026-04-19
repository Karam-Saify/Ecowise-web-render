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

export type SearchResultItem = {
  entity_type: string;
  id: number;
  title: string;
  subtitle: string;
  meta: string;
};

export type SearchResults = {
  issues: SearchResultItem[];
  proposals: SearchResultItem[];
  organizations: SearchResultItem[];
  people: SearchResultItem[];
  projects: SearchResultItem[];
};

export async function searchEcowise(query: string, limit = 5, signal?: AbortSignal): Promise<SearchResults> {
  const params = new URLSearchParams({ query, limit: String(limit) });
  const res = await apiFetch(`${API_URL}/api/v1/search?${params.toString()}`, { signal });
  return handleResponse<SearchResults>(res);
}
