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

export type IndividualProfile = {
  user_id: number;
  first_name: string;
  last_name: string;
  country: string;
  city: string;
  headline: string;
  bio: string;
  linkedin_url?: string;
  portfolio_url?: string;
  availability_status: number;
};

export type OrganizationProfile = {
  user_id: number;
  organization_name: string;
  organization_kind: string;
  mission: string;
  website_url: string;
  country: string;
  city: string;
  implementation_capacity?: string;
  verification_status: number;
};

export type GovernmentProfile = {
  user_id: number;
  entity_name: string;
  government_level: string;
  department_name: string;
  jurisdiction_country: string;
  jurisdiction_region: string;
  website_url: string;
  verification_status: number;
};

export type MyProfileResponse = {
  user_type: string;
  profile: IndividualProfile | OrganizationProfile | GovernmentProfile;
};

export async function getMyProfile(signal?: AbortSignal): Promise<MyProfileResponse> {
  const res = await apiFetch(`${API_URL}/api/v1/profile/me`, { signal });
  return handleResponse<MyProfileResponse>(res);
}

export async function updateIndividualProfile(data: Partial<IndividualProfile>): Promise<void> {
  const res = await apiFetch(`${API_URL}/api/v1/profile/individual`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  await handleResponse<{ updated: boolean }>(res);
}

export async function updateOrganizationProfile(data: Partial<OrganizationProfile>): Promise<void> {
  const res = await apiFetch(`${API_URL}/api/v1/profile/organization`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  await handleResponse<{ updated: boolean }>(res);
}

export async function updateGovernmentProfile(data: Partial<GovernmentProfile>): Promise<void> {
  const res = await apiFetch(`${API_URL}/api/v1/profile/government`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  await handleResponse<{ updated: boolean }>(res);
}
