"use client";

import { getLandingCopy } from "../../../shared/lib/landing-copy";
import type { LandingLanguage } from "../../../shared/lib/landing-language";
import { useLandingLanguage } from "../../../shared/lib/use-landing-language";

export default function FaqHero({ initialLanguage }: { initialLanguage?: LandingLanguage }) {
  const language = useLandingLanguage(initialLanguage);
  const copy = getLandingCopy(language);

  return (
    <div className="mx-auto max-w-[900px] text-center">
      <p className="text-xs font-semibold tracking-[0.12em] text-[var(--landing-primary)]">
        {language === "bn" ? "Easycom সম্পর্কে জানুন" : "GET TO KNOW EASYCOM"}
      </p>
      <h1 id="faq-title" className="mt-4 text-[clamp(2rem,3.5vw,3rem)] font-semibold leading-[1.4] tracking-normal text-[#21172F]">
        {language === "bn" ? "সচরাচর " : "Frequently asked "}
        <span className="text-[var(--landing-primary)]">{language === "bn" ? "জিজ্ঞাসা" : "questions"}</span>
      </h1>
      <p className="mx-auto mt-4 max-w-[760px] text-base leading-7 text-[#667085] sm:text-lg sm:leading-8">
        {copy.faq.subtitle}
      </p>
    </div>
  );
}
