import { API_URL, apiFetch } from "./client";

export type LoginResponse = {
  token: string;
  expires_at: string;
  user_id: number;
  user_type_id: number;
  roles: string[];
};

type ErrorBody = {
  error?: string;
  message?: string;
};

/**
 * POST /api/v1/auth/login — public; no Authorization header.
 */
export async function login(email: string, password: string): Promise<LoginResponse> {
  const trimmed = email.trim();
  const res = await fetch(`${API_URL}/api/v1/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    body: JSON.stringify({ email: trimmed, password })
  });

  const data = (await res.json().catch(() => ({}))) as ErrorBody & Partial<LoginResponse>;

  if (!res.ok) {
    const msg =
      data.error ??
      data.message ??
      (res.status === 401
        ? "Invalid email or password"
        : res.status >= 500
          ? "Something went wrong. Please try again."
          : `Login failed (${res.status})`);
    throw new Error(msg);
  }

  return {
    token: data.token as string,
    expires_at: data.expires_at as string,
    user_id: data.user_id as number,
    user_type_id: data.user_type_id as number,
    roles: Array.isArray(data.roles) ? data.roles : []
  };
}

export type IndividualProfileInput = {
  first_name: string;
  last_name: string;
  country: string;
  city: string;
  date_of_birth?: string | null;
  headline?: string;
  bio?: string;
  linkedin_url?: string;
  portfolio_url?: string;
  /** `ecowise.status.id` for individual availability (12–15). */
  availability_status?: number;
};

export type RegisterIndividualBody = {
  email: string;
  password: string;
  phone_number: string;
  profile: IndividualProfileInput;
};

/**
 * POST /api/v1/auth/register/individual — public; no JWT.
 */
export async function registerIndividual(
  body: RegisterIndividualBody
): Promise<{ user_id: number }> {
  const res = await fetch(`${API_URL}/api/v1/auth/register/individual`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    body: JSON.stringify(body)
  });

  const data = (await res.json().catch(() => ({}))) as ErrorBody & { user_id?: number };

  if (!res.ok) {
    const msg =
      data.error ??
      data.message ??
      (res.status === 409
        ? "This email is already registered. Try signing in instead."
        : res.status >= 500
          ? "Something went wrong on our side. Please try again in a moment."
          : `Registration failed (${res.status})`);
    throw new Error(msg);
  }

  return { user_id: data.user_id as number };
}

export type OrganizationProfileInput = {
  organization_name: string;
  organization_kind: string;
  registration_number?: string;
  mission?: string;
  website_url?: string;
  country: string;
  city: string;
  address_line?: string;
  founded_year?: number;
  verification_notes?: string;
  implementation_capacity?: string;
};

export type RegisterOrganizationBody = {
  email: string;
  password: string;
  phone_number: string;
  profile: OrganizationProfileInput;
};

export async function registerOrganization(
  body: RegisterOrganizationBody
): Promise<{ user_id: number }> {
  const res = await fetch(`${API_URL}/api/v1/auth/register/organization`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    body: JSON.stringify(body)
  });

  const data = (await res.json().catch(() => ({}))) as ErrorBody & { user_id?: number };

  if (!res.ok) {
    const msg =
      data.error ??
      data.message ??
      (res.status === 409
        ? "This email is already registered. Try signing in instead."
        : res.status >= 500
          ? "Something went wrong on our side. Please try again in a moment."
          : `Registration failed (${res.status})`);
    throw new Error(msg);
  }

  return { user_id: data.user_id as number };
}

export type GovernmentProfileInput = {
  entity_name: string;
  government_level: string;
  department_name?: string;
  jurisdiction_country: string;
  jurisdiction_region?: string;
  website_url?: string;
};

export type RegisterGovernmentBody = {
  email: string;
  password: string;
  phone_number: string;
  profile: GovernmentProfileInput;
};

export async function registerGovernment(
  body: RegisterGovernmentBody
): Promise<{ user_id: number }> {
  const res = await fetch(`${API_URL}/api/v1/auth/register/government`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    body: JSON.stringify(body)
  });

  const data = (await res.json().catch(() => ({}))) as ErrorBody & { user_id?: number };

  if (!res.ok) {
    const msg =
      data.error ??
      data.message ??
      (res.status === 409
        ? "This email is already registered. Try signing in instead."
        : res.status >= 500
          ? "Something went wrong on our side. Please try again in a moment."
          : `Registration failed (${res.status})`);
    throw new Error(msg);
  }

  return { user_id: data.user_id as number };
}

export type AccountSettingsBody = {
  email?: string;
  phone_number?: string;
  current_password?: string;
  new_password?: string;
};

export async function updateAccountSettings(body: AccountSettingsBody): Promise<void> {
  const res = await apiFetch(`${API_URL}/api/v1/auth/account/update`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
    throw new Error(data.error ?? data.message ?? `Request failed (${res.status})`);
  }
}
