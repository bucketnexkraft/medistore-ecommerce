"use client";

import { getLandingCopy } from "../../shared/lib/landing-copy";
import {
  type LandingLanguage,
} from "../../shared/lib/landing-language";
import { useLandingLanguage } from "../../shared/lib/use-landing-language";

type RealityCheckProps = {
  initialLanguage?: LandingLanguage;
};

export default function RealityCheck({ initialLanguage }: RealityCheckProps) {
  const copy = getLandingCopy(useLandingLanguage(initialLanguage));

  return (
    <section className="bg-white px-4 py-[clamp(56px,7vw,104px)] sm:px-6">
      <div className="mx-auto max-w-[1150px]">
        <div className="flex flex-col gap-8 border-b border-[#E7E5E4] pb-9 lg:flex-row lg:items-end lg:justify-between">
          <div className="lg:max-w-[620px]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6D28D9]">
              {copy.realityCheck.eyebrow}
            </p>
            <h2 className="mt-4 text-[34px] font-medium leading-[1.08] tracking-[-0.045em] text-[#121826] sm:text-[48px]">
              {copy.realityCheck.title}
            </h2>
          </div>
          <p className="lg:max-w-[390px] text-[15px] leading-7 text-[#667085] sm:text-[16px]">
            {copy.realityCheck.subtitle}
          </p>
        </div>

        <div className="grid gap-4 pt-8 md:grid-cols-3">
          {copy.realityCheck.rows.map((row, index) => (
            <article
              key={row.feature}
              className="rounded-[18px] border border-[#E7E5E4] bg-[#FCFBF7] p-6 transition duration-200 hover:-translate-y-1 hover:border-[#C4B5FD] hover:shadow-[0_14px_30px_rgba(30,25,45,0.07)] sm:p-7"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold tracking-[0.18em] text-[#8B8BA3]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="h-2 w-2 rounded-full bg-[#7F00FF]" aria-hidden="true" />
              </div>

              <h3 className="mt-8 min-h-[54px] text-[21px] font-semibold leading-[1.22] tracking-[-0.03em] text-[#121826]">
                {row.feature}
              </h3>

              <div className="mt-7 space-y-4 border-t border-[#E7E5E4] pt-5">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D92D20]">
                    {copy.realityCheck.marketHeading}
                  </p>
                  <p className="mt-1 text-[15px] font-semibold text-[#D92D20]">{row.marketCost}</p>
                  <p className="mt-0.5 text-[12px] text-[#98A2B3]">{row.marketNote}</p>
                </div>
                <div className="rounded-[11px] bg-[#F0FDF4] px-3.5 py-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#15803D]">
                    {copy.realityCheck.includedHeading}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-[15px] font-semibold text-[#15803D]">
                    <span aria-hidden="true">✓</span>
                    {row.included}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-5 flex flex-col gap-1 rounded-[16px] border border-[#D6F0DF] bg-[#F7FFF9] px-5 py-4 sm:flex-row sm:items-center sm:gap-4 sm:px-6">
          <span className="text-[13px] font-semibold text-[#15803D]">{copy.realityCheck.savingsLabel}</span>
          <span className="hidden h-4 w-px bg-[#B7E4C7] sm:block" aria-hidden="true" />
          <span className="text-[20px] font-semibold tracking-[-0.03em] text-[#15803D]">{copy.realityCheck.savingsValue}</span>
          <span className="text-[13px] text-[#667085]">{copy.realityCheck.savingsNote}</span>
        </div>
      </div>
    </section>
  );
}
