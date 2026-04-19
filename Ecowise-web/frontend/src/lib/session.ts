/** Session keys — token + minimal user context (server is source of truth for auth). */
const PREFIX = "ecowise_";

const KEY_TOKEN = `${PREFIX}token`;
const KEY_EXPIRES = `${PREFIX}expires_at`;
const KEY_USER_ID = `${PREFIX}user_id`;
const KEY_USER_TYPE = `${PREFIX}user_type_id`;
const KEY_ROLES = `${PREFIX}roles`;
const KEY_PREVIEW = `${PREFIX}preview_mode`;

const PREVIEW_SESSION = {
  user_id: 9001,
  user_type_id: 99,
  roles: ["GOVERNMENT", "ORGANIZATION", "INDIVIDUAL"],
  expires_at: "2099-12-31T23:59:59.000Z"
} as const;

export function saveSession(data: {
  token: string;
  expires_at: string;
  user_id: number;
  user_type_id: number;
  roles: string[];
}): void {
  try {
    sessionStorage.setItem(KEY_TOKEN, data.token);
    sessionStorage.setItem(KEY_EXPIRES, data.expires_at);
    sessionStorage.setItem(KEY_USER_ID, String(data.user_id));
    sessionStorage.setItem(KEY_USER_TYPE, String(data.user_type_id));
    sessionStorage.setItem(KEY_ROLES, JSON.stringify(data.roles));
  } catch {
    // storage full or disabled
  }
}

export function clearSession(): void {
  try {
    sessionStorage.removeItem(KEY_TOKEN);
    sessionStorage.removeItem(KEY_EXPIRES);
    sessionStorage.removeItem(KEY_USER_ID);
    sessionStorage.removeItem(KEY_USER_TYPE);
    sessionStorage.removeItem(KEY_ROLES);
    sessionStorage.removeItem(KEY_PREVIEW);
  } catch {
    // ignore
  }
}

export function enablePreviewMode(): void {
  try {
    sessionStorage.setItem(KEY_PREVIEW, "1");
    sessionStorage.setItem(KEY_USER_ID, String(PREVIEW_SESSION.user_id));
    sessionStorage.setItem(KEY_USER_TYPE, String(PREVIEW_SESSION.user_type_id));
    sessionStorage.setItem(KEY_ROLES, JSON.stringify(PREVIEW_SESSION.roles));
    sessionStorage.setItem(KEY_EXPIRES, PREVIEW_SESSION.expires_at);
  } catch {
    // ignore storage failures
  }
}

export function isPreviewMode(): boolean {
  try {
    return sessionStorage.getItem(KEY_PREVIEW) === "1";
  } catch {
    return false;
  }
}

export function getToken(): string | null {
  try {
    return sessionStorage.getItem(KEY_TOKEN);
  } catch {
    return null;
  }
}

export function getSessionMeta(): {
  user_id: number | null;
  user_type_id: number | null;
  roles: string[];
  expires_at: string | null;
} {
  try {
    if (isPreviewMode()) {
      return { ...PREVIEW_SESSION, roles: [...PREVIEW_SESSION.roles] };
    }
    const uid = sessionStorage.getItem(KEY_USER_ID);
    const ut = sessionStorage.getItem(KEY_USER_TYPE);
    const rolesRaw = sessionStorage.getItem(KEY_ROLES);
    return {
      user_id: uid ? Number(uid) : null,
      user_type_id: ut ? Number(ut) : null,
      roles: rolesRaw ? (JSON.parse(rolesRaw) as string[]) : [],
      expires_at: sessionStorage.getItem(KEY_EXPIRES)
    };
  } catch {
    return { user_id: null, user_type_id: null, roles: [], expires_at: null };
  }
}

export function isLoggedIn(): boolean {
  return isSessionValid();
}

/** True if JWT exists and `expires_at` is still in the future (30s clock skew). */
export function isSessionValid(): boolean {
  if (isPreviewMode()) return true;
  const token = getToken();
  if (!token) return false;
  const expStr = getSessionMeta().expires_at;
  if (!expStr) return true;
  const exp = new Date(expStr);
  if (Number.isNaN(exp.getTime())) return true;
  return exp.getTime() > Date.now() + 30_000;
}

/** Use on authenticated API calls (not for login). */
export function getAuthHeaders(): HeadersInit {
  const t = getToken();
  const base: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json"
  };
  if (t) base.Authorization = `Bearer ${t}`;
  return base;
}
