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

export type EntityMetric = {
  label: string;
  value: string;
};

export type EntityActivity = {
  text: string;
  created_on: string;
};

export type EntityPartner = {
  id: number;
  type: string;
  name: string;
  meta: string;
  route: string;
};

export type EntityDetail = {
  entity_type: string;
  entity_id: number;
  title: string;
  subtitle: string;
  description: string;
  location: string;
  badges: string[];
  metrics: EntityMetric[];
  activity: EntityActivity[];
  partners: EntityPartner[];
  graph: {
    nodes: number;
    edges: number;
  };
};

export async function getEntityDetail(entityType: string, entityId: number, signal?: AbortSignal): Promise<EntityDetail> {
  const params = new URLSearchParams({ entity_type: entityType, entity_id: String(entityId) });
  const res = await apiFetch(`${API_URL}/api/v1/entities/detail?${params.toString()}`, { signal });
  return handleResponse<EntityDetail>(res);
}
