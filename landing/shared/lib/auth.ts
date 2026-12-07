import { clearDomainSuccess } from "./domain-success";

export type LandingAuthSession = {
  token: string;
  user: {
    id?: number | string;
    first_name?: string;
    last_name?: string;
    email?: string;
    phone?: string;
    company_id?: string;
    domain?: string;
    current_company?: { domain?: string } | null;
    currentCompany?: { domain?: string } | null;
    role?: number | string;
  } | null;
  has_active_plan?: boolean;
  needs_plan_selection?: boolean;
  selected_plan_id?: number | string | null;
  selected_plan?: unknown;
  selected_plan_features?: string[];
  needs_ecommerce_setup?: boolean;
  needs_domain_setup?: boolean;
  next_step?: "plan" | "template" | "domain" | "complete";
  next_step_url?: string | null;
  selected_e_template_id?: number | string | null;
  ecommerce_setup_completed_at?: string | null;
};

export type LandingStoreSelection = {
  categoryId: number | null;
  templateId: number | null;
  categoryName?: string | null;
  templateName?: string | null;
  templateDescription?: string | null;
};

export type AdminTransferResponse = {
  status?: number;
  message?: string;
  transfer_code?: string;
  expires_in_seconds?: number;
  admin_login_url?: string;
};

export type LandingTransferResponse = {
  status?: number;
  message?: string;
  transfer_code?: string;
  expires_in_seconds?: number;
  landing_login_url?: string;
};

export const LANDING_AUTH_STORAGE_KEY = "landing-company-auth";
export const LANDING_STORE_SELECTION_KEY = "landing-store-selection";
export const LANDING_STORE_SELECTION_FRESH_KEY = "landing-store-selection-fresh";
export const LANDING_AUTH_CHANGED_EVENT = "landing-auth-changed";
export const LANDING_ADMIN_URL = String(process.env.NEXT_PUBLIC_ADMIN_URL || "").trim();
export const HAS_CONFIGURED_LANDING_ADMIN_URL = Boolean(LANDING_ADMIN_URL);
const landingApiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api/v1";

function emitLandingAuthChanged(session: LandingAuthSession | null = null) {
  if (typeof window === "undefined") {
    return;
  }

  window.dispatchEvent(
    new CustomEvent<LandingAuthSession | null>(LANDING_AUTH_CHANGED_EVENT, {
      detail: session,
    }),
  );
}

export function persistLandingAuth(session: LandingAuthSession) {
  if (typeof window === "undefined") {
    return;
  }

  const previousSession = readLandingAuth();
  if (String(previousSession?.user?.company_id || "") !== String(session.user?.company_id || "")) {
    clearDomainSuccess();
  }

  window.localStorage.setItem(LANDING_AUTH_STORAGE_KEY, JSON.stringify(session));
  emitLandingAuthChanged(session);
}

export function readLandingAuth(): LandingAuthSession | null {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = window.localStorage.getItem(LANDING_AUTH_STORAGE_KEY);

  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || typeof parsed.token !== "string" || !parsed.token.trim()) {
      return null;
    }

    return parsed as LandingAuthSession;
  } catch {
    return null;
  }
}

export function getLandingSessionDomain(session: LandingAuthSession | null) {
  return String(
    session?.user?.domain ||
    session?.user?.current_company?.domain ||
    session?.user?.currentCompany?.domain ||
    "",
  ).trim();
}

export async function validateLandingAuthToken(token: string) {
  if (!token.trim()) {
    return false;
  }

  try {
    const response = await fetch(`${landingApiBaseUrl}/verify-token`, {
      headers: getAuthHeaders(token),
      cache: "no-store",
    });

    return response.ok;
  } catch {
    // A temporary network failure should not log a user out. API 401/403 is
    // handled as an invalid session by callers.
    return true;
  }
}

export async function readValidLandingAuth() {
  const session = readLandingAuth();

  if (!session?.token) {
    return null;
  }

  try {
    const response = await fetch(`${landingApiBaseUrl}/verify-token`, {
      method: "POST",
      headers: getAuthHeaders(session.token),
      cache: "no-store",
    });

    if (response.status === 401 || response.status === 403) {
      clearLandingAuth();
      return null;
    }

    if (!response.ok) {
      return session;
    }

    const payload = await response.json().catch(() => null);
    if (!payload?.status) {
      clearLandingAuth();
      return null;
    }

    const refreshedSession = buildLandingAuthSession({
      ...payload,
      token: session.token,
    });
    if (String(session.user?.company_id || "") !== String(refreshedSession.user?.company_id || "")) {
      clearDomainSuccess();
    }
    // Refreshing session state must not emit the auth event, otherwise a
    // navbar listener would immediately start another refresh cycle.
    window.localStorage.setItem(
      LANDING_AUTH_STORAGE_KEY,
      JSON.stringify(refreshedSession),
    );

    return refreshedSession;
  } catch {
    // Keep the existing session during a temporary network outage.
    return session;
  }
}

export function clearLandingAuth() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(LANDING_AUTH_STORAGE_KEY);
  clearDomainSuccess();
  emitLandingAuthChanged(null);
}

export function buildLandingAuthSession(payload: Record<string, unknown>): LandingAuthSession {
  const selectedPlanId = payload.selected_plan_id;
  const selectedTemplateId = payload.selected_e_template_id;
  const completionDate = payload.ecommerce_setup_completed_at;

  return {
    token: String(payload?.token || ""),
    user: payload.user && typeof payload.user === "object"
      ? payload.user as LandingAuthSession["user"]
      : null,
    has_active_plan: Boolean(payload?.has_active_plan),
    needs_plan_selection: Boolean(payload?.needs_plan_selection),
    selected_plan_id:
      typeof selectedPlanId === "string" || typeof selectedPlanId === "number"
        ? selectedPlanId
        : null,
    selected_plan: payload?.selected_plan ?? null,
    selected_plan_features: Array.isArray(payload?.selected_plan_features)
      ? payload.selected_plan_features.map((item: unknown) => String(item || "")).filter(Boolean)
      : [],
    needs_ecommerce_setup: Boolean(payload?.needs_ecommerce_setup),
    needs_domain_setup: Boolean(payload?.needs_domain_setup),
    next_step:
      payload?.next_step === "plan" ||
      payload?.next_step === "template" ||
      payload?.next_step === "domain" ||
      payload?.next_step === "complete"
        ? payload.next_step
        : undefined,
    next_step_url: typeof payload?.next_step_url === "string" ? payload.next_step_url : null,
    selected_e_template_id:
      typeof selectedTemplateId === "string" || typeof selectedTemplateId === "number"
        ? selectedTemplateId
        : null,
    ecommerce_setup_completed_at: typeof completionDate === "string" ? completionDate : null,
  };
}

export function getAuthHeaders(token?: string | null) {
  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

export function buildAdminLoginUrl(transferCode: string) {
  const normalizedBase = String(LANDING_ADMIN_URL || "").trim().replace(/\/+$/, "");

  if (!normalizedBase) {
    return `/login?transfer_code=${encodeURIComponent(transferCode)}`;
  }

  return `${normalizedBase}/login?transfer_code=${encodeURIComponent(transferCode)}`;
}

export async function requestAdminTransferCode(token: string) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api/v1"}/auth/admin-transfer`, {
    method: "POST",
    headers: getAuthHeaders(token),
  });

  const payload = (await response.json().catch(() => null)) as AdminTransferResponse | null;

  if (!response.ok || !payload?.status || !payload.transfer_code) {
    throw new Error(payload?.message || "Failed to create admin login handoff.");
  }

  return payload;
}

export async function consumeLandingTransferCode(transferCode: string) {
  const response = await fetch(`${landingApiBaseUrl}/auth/landing-transfer/consume`, {
    method: "POST",
    headers: {
      ...getAuthHeaders(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ transfer_code: transferCode }),
  });

  const payload = (await response.json().catch(() => null)) as (LandingTransferResponse & Record<string, unknown>) | null;

  if (!response.ok || !payload?.status || typeof payload.token !== "string") {
    throw new Error(payload?.message || "Landing login transfer failed.");
  }

  return payload;
}

export function persistLandingStoreSelection(selection: LandingStoreSelection) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(
    LANDING_STORE_SELECTION_KEY,
    JSON.stringify(selection),
  );
  window.sessionStorage.setItem(LANDING_STORE_SELECTION_FRESH_KEY, "1");
}

export function clearLandingStoreSelection() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(LANDING_STORE_SELECTION_KEY);
  window.sessionStorage.removeItem(LANDING_STORE_SELECTION_FRESH_KEY);
}

export function hasFreshLandingStoreSelection() {
  if (typeof window === "undefined") {
    return false;
  }

  return window.sessionStorage.getItem(LANDING_STORE_SELECTION_FRESH_KEY) === "1";
}

export function consumeFreshLandingStoreSelection() {
  if (typeof window === "undefined") {
    return false;
  }

  const isFresh = window.sessionStorage.getItem(LANDING_STORE_SELECTION_FRESH_KEY) === "1";
  window.sessionStorage.removeItem(LANDING_STORE_SELECTION_FRESH_KEY);
  return isFresh;
}

export function readLandingStoreSelection(): LandingStoreSelection | null {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = window.localStorage.getItem(LANDING_STORE_SELECTION_KEY);

  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw);

    if (!parsed || typeof parsed !== "object") {
      return null;
    }

    return {
      categoryId:
        typeof parsed.categoryId === "number" ? parsed.categoryId : null,
      templateId:
        typeof parsed.templateId === "number" ? parsed.templateId : null,
      categoryName:
        typeof parsed.categoryName === "string" ? parsed.categoryName : null,
      templateName:
        typeof parsed.templateName === "string" ? parsed.templateName : null,
      templateDescription:
        typeof parsed.templateDescription === "string" ? parsed.templateDescription : null,
    };
  } catch {
    return null;
  }
}
