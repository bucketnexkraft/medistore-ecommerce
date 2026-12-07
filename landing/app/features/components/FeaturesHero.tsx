"use client";

import { getLandingCopy } from "../../../shared/lib/landing-copy";
import { useLandingLanguage } from "../../../shared/lib/use-landing-language";

export default function FeaturesHero() {
  const language = useLandingLanguage();
  const copy = getLandingCopy(language);

  return (
    <section aria-labelledby="features-page-title" className="bg-[#FCFBF7] px-6 pb-10 pt-32 sm:px-8 sm:pb-12 lg:px-12 lg:pt-36">
      <div className="mx-auto max-w-[900px] text-center">
        <p className="text-xs font-semibold tracking-[0.12em] text-[var(--landing-primary)]">
          {language === "bn" ? "ব্যবসার সবকিছু এক জায়গায়" : "ONE PLATFORM FOR YOUR BUSINESS"}
        </p>
        <h1 id="features-page-title" className="mt-4 text-[clamp(2rem,3.5vw,3rem)] font-semibold leading-[1.4] tracking-normal text-[#21172F]">
          {language === "bn" ? "আধুনিক ই-কমার্সের জন্য " : "Powerful features for "}
          <span className="text-[var(--landing-primary)]">{language === "bn" ? "শক্তিশালী ফিচার" : "modern ecommerce"}</span>
        </h1>
        <p className="mx-auto mt-4 max-w-[760px] text-base leading-7 text-[#667085] sm:text-lg sm:leading-8">
          {copy.featuresPage.subtitle}
        </p>
      </div>
    </section>
  );
}
