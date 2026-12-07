"use client";

import { FiArrowRight, FiUsers } from "react-icons/fi";
import { toStaticHref } from "../../shared/lib/static-export";
import { getLandingCopy } from "../../shared/lib/landing-copy";
import {
  type LandingLanguage,
} from "../../shared/lib/landing-language";
import { useLandingLanguage } from "../../shared/lib/use-landing-language";

type GroupPurchaseProps = {
  initialLanguage?: LandingLanguage;
};

export default function GroupPurchase({ initialLanguage }: GroupPurchaseProps) {
  const copy = getLandingCopy(useLandingLanguage(initialLanguage));
  const currentMembers = 5;

  return (
    <section className="bg-white px-4 py-[clamp(60px,8vw,120px)] sm:px-6">
      <div className="mx-auto grid max-w-[1150px] items-center gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
        <div>
          <p className="inline-flex rounded-full border border-[#EADFD5] bg-[#FCFBF7] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6D28D9]">
            {copy.groupPurchase.eyebrow}
          </p>
          <h2 className="mt-6 text-[34px] font-medium leading-[1.08] tracking-[-0.045em] text-[#121826] sm:text-[48px]">
            {copy.groupPurchase.title}
          </h2>
          <p className="mt-5 max-w-[500px] text-[15px] leading-7 text-[#667085] sm:text-[17px]">
            {copy.groupPurchase.subtitle}
          </p>
          <a href={toStaticHref("/group-purchase")} className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#5423E7] px-5 py-3 text-[14px] font-semibold text-white transition hover:bg-[#4520BE]">
            {copy.groupPurchase.action}
            <FiArrowRight className="h-4 w-4" />
          </a>
        </div>

        <div className="rounded-[22px] border border-[#E3D8FF] bg-[#F8F5FF] p-4 sm:p-5">
          <div className="rounded-[17px] bg-white p-5 shadow-[0_14px_34px_rgba(30,25,45,0.06)] sm:p-6">
            <div className="flex items-start justify-between gap-5">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8B8BA3]">{copy.groupPurchase.productLabel}</p>
                <h3 className="mt-2 text-[22px] font-semibold tracking-[-0.03em] text-[#121826]">{copy.groupPurchase.productName}</h3>
              </div>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#F4ECFF] text-[#5423E7]"><FiUsers className="h-5 w-5" /></span>
            </div>

            <div className="mt-7 flex items-end justify-between gap-4">
              <div><p className="text-[30px] font-semibold tracking-[-0.05em] text-[#5423E7]">{currentMembers}</p><p className="text-[12px] text-[#667085]">{copy.groupPurchase.joinedLabel}</p></div>
              <p className="text-right text-[14px] font-semibold text-[#15803D]">10%<span className="ml-1 text-[12px] font-medium">{copy.groupPurchase.discountLabel}</span></p>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#EDE9FE]"><div className="h-full w-1/2 rounded-full bg-[#7F00FF]" /></div>

            <div className="mt-6 grid grid-cols-3 gap-2">
              {copy.groupPurchase.tiers.map((tier, index) => (
                <div key={tier.members} className={`rounded-[11px] border px-3 py-3 ${index === 1 ? "border-[#C4B5FD] bg-[#F4ECFF]" : "border-[#E7E5E4] bg-[#FCFBF7]"}`}>
                  <p className="text-[11px] font-semibold text-[#24324A]">{tier.members}</p>
                  <p className="mt-1 text-[12px] font-semibold text-[#6D28D9]">{tier.discount}</p>
                </div>
              ))}
            </div>
            <p className="mt-5 border-t border-[#E7E5E4] pt-4 text-[12px] text-[#667085]">{copy.groupPurchase.note}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
