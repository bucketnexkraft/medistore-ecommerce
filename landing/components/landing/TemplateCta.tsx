"use client";

import { FiArrowRight } from "react-icons/fi";
import { getLandingCopy } from "../../shared/lib/landing-copy";
import {
  type LandingLanguage,
} from "../../shared/lib/landing-language";
import { useLandingLanguage } from "../../shared/lib/use-landing-language";

type TemplateCtaProps = {
  initialLanguage?: LandingLanguage;
};

export default function TemplateCta({ initialLanguage }: TemplateCtaProps) {
  const copy = getLandingCopy(useLandingLanguage(initialLanguage));

  return (
    <section id="template-cta" className="bg-[#FCFBF7] px-4 py-[clamp(28px,4vw,56px)] sm:px-6">
      <div className="mx-auto max-w-[1150px]">
        <div className="relative overflow-hidden rounded-[22px] border border-[#DDD1F7] bg-[#F8F5FF] px-6 py-7 shadow-[0_14px_34px_rgba(84,35,231,0.07)] sm:px-9 sm:py-8 lg:px-11">
          <div className="pointer-events-none absolute -right-16 -top-24 h-56 w-56 rounded-full bg-[#D9CCFF]/35 blur-3xl" />
          <div className="relative flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
            <div className="max-w-[650px]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6D28D9]">{copy.templateCta.eyebrow}</p>
              <h2 className="mt-3 text-[28px] font-medium leading-[1.12] tracking-[-0.04em] text-[#121826] sm:text-[38px]">{copy.templateCta.title}</h2>
              <p className="mt-3 max-w-[570px] text-[14px] leading-6 text-[#667085] sm:text-[15px]">{copy.templateCta.subtitle}</p>
            </div>
            <a href="#support" className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-[11px] bg-[#7F00FF] px-5 text-[14px] font-semibold text-white transition hover:bg-[#6D00DB] sm:px-6">
              {copy.templateCta.action}
              <FiArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
