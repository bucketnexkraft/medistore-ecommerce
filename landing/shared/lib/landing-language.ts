export const LANDING_LANGUAGE_COOKIE = "landing-language";
export const LANDING_LANGUAGE_EVENT = "landing-language-change";
export const LANDING_LANGUAGE_STORAGE_KEY = "landing-language";

export type LandingLanguage = "en" | "bn";

export const LANDING_LANGUAGE_OPTIONS: Array<{
  code: LandingLanguage;
  label: string;
}> = [
  { code: "en", label: "English" },
  { code: "bn", label: "বাংলা" },
];

export function normalizeLandingLanguage(value?: string | null): LandingLanguage {
  return value?.toLowerCase() === "bn" ? "bn" : "en";
}

export function getLandingLanguageFromDocument(): LandingLanguage {
  if (typeof document === "undefined") {
    return "en";
  }

  const cookieMatch = document.cookie
    .split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith(`${LANDING_LANGUAGE_COOKIE}=`));

  if (cookieMatch) {
    return normalizeLandingLanguage(decodeURIComponent(cookieMatch.split("=").slice(1).join("=")));
  }

  const stored = window.localStorage.getItem(LANDING_LANGUAGE_STORAGE_KEY);
  return normalizeLandingLanguage(stored);
}

export function setLandingLanguageOnDocument(language: LandingLanguage) {
  if (typeof document === "undefined") {
    return;
  }

  const normalized = normalizeLandingLanguage(language);
  document.documentElement.lang = normalized;
  const expires = new Date();
  expires.setFullYear(expires.getFullYear() + 1);

  document.cookie = `${LANDING_LANGUAGE_COOKIE}=${normalized}; path=/; expires=${expires.toUTCString()}; SameSite=Lax`;
  window.localStorage.setItem(LANDING_LANGUAGE_STORAGE_KEY, normalized);
  window.dispatchEvent(new Event(LANDING_LANGUAGE_EVENT));
}
