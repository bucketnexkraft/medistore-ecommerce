"use client";

import { FiCheck, FiMonitor, FiRefreshCw, FiShoppingBag, FiSmartphone } from "react-icons/fi";
import { getLandingCopy } from "../../shared/lib/landing-copy";
import {
  type LandingLanguage,
} from "../../shared/lib/landing-language";
import { useLandingLanguage } from "../../shared/lib/use-landing-language";

type OmnichannelProps = {
  initialLanguage?: LandingLanguage;
};

export default function Omnichannel({ initialLanguage }: OmnichannelProps) {
  const copy = getLandingCopy(useLandingLanguage(initialLanguage));

  return (
    <section className="bg-[#EFF4FD] px-4 py-[clamp(60px,8vw,120px)] sm:px-6">
      <div className="mx-auto grid max-w-[1150px] items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
        <div className="order-2 lg:order-1">
          <p className="inline-flex rounded-full border border-[#F5D1CC] bg-white px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D92D20]">
            {copy.omnichannel.eyebrow}
          </p>
          <h2 className="mt-6 text-[34px] font-medium leading-[1.08] tracking-[-0.045em] text-[#121826] sm:text-[48px]">{copy.omnichannel.title}</h2>
          <p className="mt-5 text-[15px] leading-7 text-[#667085] sm:text-[17px]">{copy.omnichannel.subtitle}</p>

          <div className="mt-8 space-y-5">
            {copy.omnichannel.features.map((feature, index) => (
              <div key={feature.title} className="flex gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-white text-[#5423E7] shadow-sm">
                  {index === 0 ? <FiShoppingBag className="h-4 w-4" /> : index === 1 ? <FiRefreshCw className="h-4 w-4" /> : <FiCheck className="h-4 w-4" />}
                </span>
                <div><h3 className="text-[16px] font-semibold text-[#121826]">{feature.title}</h3><p className="mt-1 text-[13px] leading-6 text-[#667085]">{feature.description}</p></div>
              </div>
            ))}
          </div>
        </div>

        <div className="order-1 rounded-[22px] border border-[#D8E3F4] bg-white p-4 shadow-[0_18px_45px_rgba(30,25,45,0.07)] sm:p-5 lg:order-2">
          <div className="overflow-hidden rounded-[16px] border border-[#E7E5E4] bg-[#F8FAFD]">
            <div className="flex items-center justify-between border-b border-[#E7E5E4] bg-white px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2.5"><span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-[#5423E7] text-white"><FiMonitor className="h-4 w-4" /></span><span className="text-[13px] font-semibold text-[#24324A]">Store overview</span></div>
              <span className="text-[11px] font-semibold text-[#15803D]">{copy.omnichannel.syncLabel}</span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 p-4 sm:gap-3 sm:p-5">
              {["৳48,200", "৳31,850", "286"].map((value, index) => (
                <div key={value} className="rounded-[12px] border border-[#E7E5E4] bg-white px-3 py-3 sm:px-4"><p className="text-[10px] text-[#8B8BA3]">{copy.omnichannel.statLabels[index]}</p><p className="mt-1.5 text-[16px] font-semibold tracking-[-0.03em] text-[#121826] sm:text-[19px]">{value}</p></div>
              ))}
            </div>

            <div className="mx-4 rounded-[14px] border border-[#D8E3F4] bg-white p-4 sm:mx-5 sm:p-5">
              <div className="flex items-center justify-between"><p className="text-[12px] font-semibold text-[#24324A]">Today&apos;s activity</p><FiRefreshCw className="h-4 w-4 text-[#5423E7]" /></div>
              <div className="mt-5 flex h-[100px] items-end gap-2 sm:h-[125px] sm:gap-3">
                {[42, 67, 52, 84, 61, 75, 92].map((height, index) => <span key={index} className={`flex-1 rounded-t-[5px] ${index === 6 ? "bg-[#5423E7]" : "bg-[#D9CCFF]"}`} style={{ height: `${height}%` }} />)}
              </div>
              <div className="mt-3 flex items-center justify-between text-[10px] text-[#98A2B3]"><span>Showroom</span><span className="flex items-center gap-1.5"><FiSmartphone className="h-3 w-3" /> Online store</span></div>
            </div>

            <p className="px-4 py-4 text-[12px] font-medium text-[#667085] sm:px-5">{copy.omnichannel.footerLabel}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
