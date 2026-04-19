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

export type AdminUser = {
  id: number;
  email: string;
  user_type_id: number;
  status_id: number;
  email_verified: boolean;
  profile_completed: boolean;
  last_login_at: string | null;
  created_on: string;
};

export type AdminStats = {
  total_users: number;
  total_issues: number;
  total_projects: number;
};

export async function getAdminUsers(signal?: AbortSignal): Promise<{ users: AdminUser[]; total: number }> {
  const res = await apiFetch(`${API_URL}/api/v1/admin/users`, { signal });
  return handleResponse<{ users: AdminUser[]; total: number }>(res);
}

export async function getAdminStats(signal?: AbortSignal): Promise<AdminStats> {
  const res = await apiFetch(`${API_URL}/api/v1/admin/stats`, { signal });
  return handleResponse<AdminStats>(res);
}

export async function suspendUser(userId: number): Promise<void> {
  const res = await apiFetch(`${API_URL}/api/v1/admin/users/suspend`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id: userId }),
  });
  await handleResponse<{ success: boolean }>(res);
}
