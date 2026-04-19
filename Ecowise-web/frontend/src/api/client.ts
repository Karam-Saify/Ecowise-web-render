import { clearSession, getToken, getAuthHeaders } from "../lib/session";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

export type Example = {
  id: number;
  name: string;
  created_at: string;
};

type ListExamplesResponse = {
  examples: Example[];
};

type ApiError = {
  message?: string;
  error?: string;
};

/** Central fetch: merges auth headers; on 401 with a sent token, clear session and notify app. */
export async function apiFetch(input: string, init?: RequestInit): Promise<Response> {
  const headers = new Headers(init?.headers);
  const auth = getAuthHeaders() as Record<string, string>;
  for (const [k, v] of Object.entries(auth)) {
    if (!headers.has(k)) headers.set(k, v);
  }

  const hadToken = Boolean(getToken());

  const res = await fetch(input, { ...init, headers });

  if (res.status === 401 && hadToken) {
    clearSession();
    window.dispatchEvent(new CustomEvent("ecowise:auth-unauthorized"));
  }

  return res;
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let msg = `Request failed with status ${res.status}`;
    try {
      const body = (await res.json()) as ApiError;
      if (body.error) msg = body.error;
      else if (body.message) msg = body.message;
    } catch {
      // ignore JSON parse errors
    }
    throw new Error(msg);
  }
  return (await res.json()) as T;
}

export async function listExamples(signal?: AbortSignal): Promise<Example[]> {
  const res = await apiFetch(`${API_URL}/api/v1/examples`, { signal });
  const data = await handleResponse<ListExamplesResponse>(res);
  return data.examples;
}

export async function createExample(name: string): Promise<number> {
  const res = await apiFetch(`${API_URL}/api/v1/examples`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name })
  });
  const data = await handleResponse<{ id: number }>(res);
  return data.id;
}

export async function deleteExamples(ids: number[]): Promise<Record<number, boolean>> {
  if (!ids.length) return {};
  const res = await apiFetch(`${API_URL}/api/v1/examples/delete`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ids })
  });
  const data = await handleResponse<{ deleted: Record<number, boolean> }>(res);
  return data.deleted;
}
