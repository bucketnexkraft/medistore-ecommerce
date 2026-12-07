const REFERRAL_STORAGE_KEY = "landing_referral_code";

export function resolveLandingReferralCode(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  const params = new URLSearchParams(window.location.search);
  const fromQuery = String(params.get("referral_code") || params.get("ref") || "").trim();

  if (fromQuery !== "") {
    window.localStorage.setItem(REFERRAL_STORAGE_KEY, fromQuery);
    return fromQuery;
  }

  const stored = String(window.localStorage.getItem(REFERRAL_STORAGE_KEY) || "").trim();
  return stored !== "" ? stored : null;
}

export function clearLandingReferralCode(): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(REFERRAL_STORAGE_KEY);
}
