"use client";

import { getLandingCopy } from "../../shared/lib/landing-copy";
import { FiArrowRight, FiBox, FiFileText, FiLayers, FiPackage } from "react-icons/fi";
import {
  type LandingLanguage,
} from "../../shared/lib/landing-language";
import { useLandingLanguage } from "../../shared/lib/use-landing-language";

type CourierConnectProps = {
  initialLanguage?: LandingLanguage;
};

export default function CourierConnect({ initialLanguage }: CourierConnectProps) {
  const copy = getLandingCopy(useLandingLanguage(initialLanguage));

  return (
    <section className="bg-[#EFF4FD] px-4 py-[clamp(60px,8vw,120px)] sm:px-6">
      <div className="mx-auto grid max-w-[1150px] items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-16">
        <div className="rounded-[22px] border border-[#D8E3F4] bg-white p-4 shadow-[0_18px_45px_rgba(30,25,45,0.07)] sm:p-5">
          <div className="rounded-[16px] bg-[#F8FAFD] p-5 sm:p-6">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[13px] bg-[#5423E7] text-white"><FiPackage className="h-5 w-5" aria-hidden="true" /></div>
              <div className="flex w-full flex-wrap justify-start gap-2 sm:w-auto sm:justify-end">
                {copy.courierConnect.providers.map((provider, index) => (
                  <span key={provider} className="rounded-[9px] border border-[#E7E5E4] bg-white px-3 py-2 text-[11px] font-semibold text-[#344054] shadow-sm">
                    <span className={`mr-1.5 inline-block h-2 w-2 rounded-full ${index === 0 ? "bg-[#EF4444]" : index === 1 ? "bg-[#3B82F6]" : index === 2 ? "bg-[#F97316]" : "bg-[#22C55E]"}`} />
                    {provider}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-7 flex flex-col items-stretch gap-3 rounded-[14px] border border-[#D8E3F4] bg-white px-4 py-4 sm:flex-row sm:items-center">
              <div className="flex shrink-0 -space-x-2" aria-hidden="true">
                <span className="flex h-9 w-9 items-center justify-center rounded-[9px] border-2 border-white bg-[#E8F0FF] text-[#5423E7]"><FiBox className="h-4 w-4" aria-hidden="true" /></span>
                <span className="flex h-9 w-9 items-center justify-center rounded-[9px] border-2 border-white bg-[#F4ECFF] text-[#5423E7]"><FiBox className="h-4 w-4" aria-hidden="true" /></span>
                <span className="flex h-9 w-9 items-center justify-center rounded-[9px] border-2 border-white bg-[#FFF1F0] text-[#D92D20]">+12</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold text-[#24324A]">{copy.courierConnect.orderLabel}</p>
                <p className="mt-1 text-[11px] text-[#98A2B3]">{copy.courierConnect.orderStatus}</p>
              </div>
              <span className="flex h-9 w-9 shrink-0 self-end rounded-full bg-[#5423E7] text-white sm:ml-auto sm:self-auto"><FiArrowRight className="m-auto h-4 w-4" aria-hidden="true" /></span>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="flex min-h-[108px] flex-col items-center justify-center rounded-[14px] border border-[#E7E5E4] bg-white text-center">
                <FiFileText className="h-6 w-6 text-[#5423E7]" aria-hidden="true" />
                <span className="mt-2 text-[12px] font-semibold text-[#667085]">Shipping label</span>
              </div>
              <div className="flex min-h-[108px] flex-col items-center justify-center rounded-[14px] border border-[#E7E5E4] bg-white text-center">
                <FiLayers className="h-6 w-6 text-[#5423E7]" aria-hidden="true" />
                <span className="mt-2 text-[12px] font-semibold text-[#667085]">{copy.courierConnect.orderAction}</span>
              </div>
            </div>
          </div>
        </div>

        <div>
          <p className="inline-flex rounded-full border border-[#F5D1CC] bg-white px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D92D20]">
            {copy.courierConnect.eyebrow}
          </p>
          <h2 className="mt-6 text-[34px] font-medium leading-[1.08] tracking-[-0.045em] text-[#121826] sm:text-[48px]">{copy.courierConnect.title}</h2>
          <p className="mt-5 text-[15px] leading-7 text-[#667085] sm:text-[17px]">{copy.courierConnect.subtitle}</p>

          <div className="mt-8 space-y-5">
            {copy.courierConnect.steps.map((step, index) => (
              <div key={step.title} className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-white text-[13px] font-semibold text-[#D92D20] shadow-sm">{index + 1}</span>
                <div><h3 className="text-[16px] font-semibold text-[#121826]">{step.title}</h3><p className="mt-1 text-[13px] leading-6 text-[#667085]">{step.description}</p></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
