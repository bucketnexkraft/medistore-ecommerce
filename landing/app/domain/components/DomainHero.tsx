"use client";

import { useLandingLanguage } from "../../../shared/lib/use-landing-language";
import { getDomainCopy } from "../_data/domainCopy";


export default function DomainHero() {
  const copy = getDomainCopy(useLandingLanguage());
  return (
    <div className="mx-auto max-w-[1162px]">
      <div className="max-w-[560px]">
        <h1 className="text-[38px] font-semibold leading-[1.08] tracking-[-0.045em] text-[#111827] sm:text-[56px]">
          {copy.title}
        </h1>

        <p className="mt-5 text-[13px] leading-[1.42] tracking-[-0.02em] text-[#6B7280] sm:text-sm">
          {copy.subtitle}
        </p>
      </div>
    </div>
  );
}
