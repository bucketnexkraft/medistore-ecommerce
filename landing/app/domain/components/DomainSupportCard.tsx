"use client";

import { FiArrowRight } from "react-icons/fi";
import { useLandingLanguage } from "../../../shared/lib/use-landing-language";
import { getDomainCopy } from "../_data/domainCopy";

export default function DomainSupportCard() {
  const copy = getDomainCopy(useLandingLanguage());
  return (
    <div className="mx-auto mt-5 max-w-[1162px] rounded-[18px] border border-[#ECE9E3] bg-linear-to-r from-[#FFF0F5] to-[#F7F8F0] px-5 py-5 shadow-[0_10px_30px_rgba(17,24,39,0.04)] sm:px-6">
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="max-w-[360px]">
          <h2 className="text-[22px] font-semibold leading-[1.2] tracking-[-0.03em] text-[#212124]">
            {copy.supportTitle}
          </h2>

          <p className="mt-3 text-[12px] leading-[1.5] tracking-[-0.02em] text-[#8B8BA3]">
            {copy.supportSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-full bg-[#212124] px-5 py-3 text-[12px] font-semibold leading-none text-white transition hover:bg-[#111827]"
          >
            <span>{copy.guide}</span>
            <FiArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            className="inline-flex items-center gap-2 text-[12px] font-medium leading-none text-[#212124] underline decoration-[#212124] underline-offset-2"
          >
            <span>{copy.contact}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
