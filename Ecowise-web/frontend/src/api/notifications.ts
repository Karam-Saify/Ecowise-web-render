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

export type ConversationNotification = {
  id: number;
  project_id: number;
  conversation_type: string;
  title: string;
  status_id: number;
  created_by: number;
  created_on: string;
  updated_on: string;
};

export type NotificationsResponse = {
  conversations: ConversationNotification[];
};

export async function getNotifications(signal?: AbortSignal): Promise<NotificationsResponse> {
  const res = await apiFetch(`${API_URL}/api/v1/notifications`, { signal });
  return handleResponse<NotificationsResponse>(res);
}
