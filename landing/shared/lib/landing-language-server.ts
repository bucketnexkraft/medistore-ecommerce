import { cookies } from "next/headers";
import { LANDING_LANGUAGE_COOKIE, normalizeLandingLanguage } from "./landing-language";

export async function getLandingLanguageFromServer() {
  // Static exports cannot read request cookies during prerendering.
  // The client-side language switch still updates the page after hydration.
  if (process.env.NEXT_EXPORT === "true") {
    return "en" as const;
  }

  const cookieStore = await cookies();

  return normalizeLandingLanguage(cookieStore.get(LANDING_LANGUAGE_COOKIE)?.value || null);
}
