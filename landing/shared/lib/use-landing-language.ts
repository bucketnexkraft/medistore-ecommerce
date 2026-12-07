"use client";

import { useEffect, useState } from "react";
import {
  getLandingLanguageFromDocument,
  LANDING_LANGUAGE_EVENT,
  type LandingLanguage,
} from "./landing-language";

export function useLandingLanguage(initialLanguage: LandingLanguage = "en") {
  const [language, setLanguage] = useState<LandingLanguage>(initialLanguage);

  useEffect(() => {
    const syncLanguage = () => setLanguage(getLandingLanguageFromDocument());

    syncLanguage();
    window.addEventListener(LANDING_LANGUAGE_EVENT, syncLanguage);

    return () => window.removeEventListener(LANDING_LANGUAGE_EVENT, syncLanguage);
  }, []);

  return language;
}
