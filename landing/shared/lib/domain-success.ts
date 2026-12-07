export const DOMAIN_SUCCESS_STORAGE_KEY = "landing-domain-success";

export type DomainSuccessPayload = {
  companyId: string;
  storeUrl: string;
  adminUrl: string;
};

export function getLandingAdminUrl() {
  const baseUrl = String(process.env.NEXT_PUBLIC_ADMIN_URL || "")
    .trim()
    .replace(/\/+$/, "");

  return baseUrl ? `${baseUrl}/login` : "/login";
}

export function persistDomainSuccess(payload: DomainSuccessPayload) {
  if (typeof window === "undefined") {
    return;
  }

  window.sessionStorage.setItem(DOMAIN_SUCCESS_STORAGE_KEY, JSON.stringify(payload));
}

export function clearDomainSuccess() {
  if (typeof window !== "undefined") {
    window.sessionStorage.removeItem(DOMAIN_SUCCESS_STORAGE_KEY);
  }
}

export function readDomainSuccess(companyId: string | null | undefined): DomainSuccessPayload | null {
  if (typeof window === "undefined" || !companyId) {
    return null;
  }

  try {
    const stored = window.sessionStorage.getItem(DOMAIN_SUCCESS_STORAGE_KEY);
    const parsed = stored ? JSON.parse(stored) as Partial<DomainSuccessPayload> : null;

    // Older entries have no company ID, so they cannot safely be shown to an account.
    if (String(parsed?.companyId || "") !== String(companyId)) {
      clearDomainSuccess();
      return null;
    }

    const storeUrl = String(parsed?.storeUrl || "").trim();
    return storeUrl ? { companyId: String(companyId), storeUrl, adminUrl: getLandingAdminUrl() } : null;
  } catch {
    clearDomainSuccess();
    return null;
  }
}
