"use client";

import { FiArrowRight, FiCheck, FiShare2, FiTrendingUp } from "react-icons/fi";
import { toStaticHref } from "../../shared/lib/static-export";
import { getLandingCopy } from "../../shared/lib/landing-copy";
import {
  type LandingLanguage,
} from "../../shared/lib/landing-language";
import { useLandingLanguage } from "../../shared/lib/use-landing-language";

type ReferralProps = {
  initialLanguage?: LandingLanguage;
};

export default function Referral({ initialLanguage }: ReferralProps) {
  const copy = getLandingCopy(useLandingLanguage(initialLanguage));
  return (
    <section className="bg-[#FCFBF7] px-4 py-[clamp(56px,7vw,104px)] sm:px-6">
      <div className="mx-auto max-w-[1150px]">
        <div className="grid gap-5 rounded-[22px] border border-[#DDD1F7] bg-[#F8F5FF] p-5 sm:p-7 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:p-9">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6D28D9]">{copy.referral.eyebrow}</p>
            <h2 className="mt-4 text-[32px] font-medium leading-[1.08] tracking-[-0.045em] text-[#121826] sm:text-[44px]">{copy.referral.title}</h2>
            <p className="mt-4 max-w-[470px] text-[14px] leading-6 text-[#667085] sm:text-[16px]">{copy.referral.subtitle}</p>

            <div className="mt-8 rounded-[16px] border border-[#E3D8FF] bg-white p-4 shadow-[0_10px_24px_rgba(84,35,231,0.06)] sm:p-5">
              <div className="flex items-start justify-between gap-4">
                <div><p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8B8BA3]">{copy.referral.chartTitle}</p><p className="mt-1 text-[26px] font-semibold tracking-[-0.04em] text-[#5423E7]">{copy.referral.chartValue}</p><p className="mt-0.5 text-[12px] text-[#667085]">{copy.referral.chartCaption}</p></div>
                <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#F4ECFF] text-[#5423E7]"><FiTrendingUp className="h-4 w-4" /></span>
              </div>
              <div className="mt-5 flex h-[62px] items-end gap-2">
                {[28, 38, 34, 52, 48, 68, 82, 100].map((height, index) => <span key={index} className={`flex-1 rounded-t-[4px] ${index === 7 ? "bg-[#7F00FF]" : "bg-[#D9CCFF]"}`} style={{ height: `${height}%` }} />)}
              </div>
            </div>

          </div>

          <div className="rounded-[17px] border border-[#E7E5E4] bg-white p-5 shadow-[0_12px_28px_rgba(30,25,45,0.05)] sm:p-6">
            <div className="flex items-start justify-between gap-4 rounded-[13px] bg-[#FCFBF7] px-4 py-3.5"><p className="max-w-[520px] text-[14px] font-semibold leading-6 text-[#121826]">{copy.referral.note}</p><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#F4ECFF] text-[#5423E7]"><FiShare2 className="h-4 w-4" /></span></div>
            <div className="mt-4 space-y-3">
              {copy.referral.steps.map((step, index) => (
                <div key={step.title} className="flex gap-4 rounded-[13px] border border-[#EEEAE5] bg-[#FCFBF7] px-4 py-4 transition hover:border-[#D8C6FF] hover:bg-[#FDFBFF]">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#EDE3FF] text-[13px] font-semibold text-[#5423E7]">{index + 1}</span>
                  <div><h3 className="text-[15px] font-semibold text-[#121826]">{step.title}</h3><p className="mt-1 text-[13px] leading-6 text-[#667085]">{step.description}</p></div>
                  <FiCheck className="ml-auto mt-1 h-4 w-4 shrink-0 text-[#22A05A]" />
                </div>
              ))}
            </div>
            <a href={toStaticHref("/themes")} className="mt-3 inline-flex items-center gap-2 text-[13px] font-semibold text-[#5423E7] transition hover:text-[#4520BE]">{copy.referral.copyAction}<FiArrowRight className="h-4 w-4" /></a>
          </div>
        </div>
      </div>
    </section>
  );
}
