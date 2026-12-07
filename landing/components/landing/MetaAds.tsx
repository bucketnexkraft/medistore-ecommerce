"use client";

import { getLandingCopy } from "../../shared/lib/landing-copy";
import {
  type LandingLanguage,
} from "../../shared/lib/landing-language";
import { useLandingLanguage } from "../../shared/lib/use-landing-language";

type MetaAdsProps = {
  initialLanguage?: LandingLanguage;
};

export default function MetaAds({ initialLanguage }: MetaAdsProps) {
  const copy = getLandingCopy(useLandingLanguage(initialLanguage));

  return (
    <section className="bg-[#EFF4FD] px-4 py-[clamp(60px,8vw,120px)] sm:px-6">
      <div className="mx-auto grid max-w-[1150px] items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-16">
        <div className="rounded-[22px] border border-[#DDD1F7] bg-white p-4 shadow-[0_18px_45px_rgba(30,25,45,0.08)] sm:p-5">
          <div className="flex items-center justify-between rounded-[14px] bg-[#F4ECFF] px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-[#5423E7] text-[15px] font-bold text-white">M</span>
              <span className="text-[13px] font-semibold text-[#121826]">Meta Ads</span>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#15803D]"><span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />{copy.metaAds.campaigns[0]?.status}</span>
          </div>

          <div className="grid grid-cols-3 gap-2.5 py-4 sm:gap-3 sm:py-5">
            {copy.metaAds.stats.map((stat) => (
              <div key={stat.label} className="rounded-[12px] border border-[#E7E5E4] px-3 py-3 sm:px-4">
                <p className="text-[10px] font-medium text-[#8B8BA3]">{stat.label}</p>
                <p className="mt-1.5 text-[17px] font-semibold tracking-[-0.03em] text-[#121826] sm:text-[20px]">{stat.value}</p>
              </div>
            ))}
          </div>

          <div className="overflow-hidden rounded-[14px] border border-[#E7E5E4]">
            {copy.metaAds.campaigns.map((campaign, index) => (
              <div key={campaign.name} className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-4 ${index > 0 ? "border-t border-[#E7E5E4]" : ""}`}>
                <div className="flex items-center gap-2.5">
                  <span className={`h-2 w-2 rounded-full ${campaign.status === "Review" || campaign.status === "রিভিউ" ? "bg-[#F59E0B]" : "bg-[#22C55E]"}`} />
                  <div><p className="text-[13px] font-semibold text-[#24324A]">{campaign.name}</p><p className="mt-0.5 text-[11px] text-[#98A2B3]">{campaign.status}</p></div>
                </div>
                <span className="text-[12px] font-semibold text-[#6D28D9]">{campaign.result}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <p className="inline-flex rounded-full border border-[#C9DAFF] bg-white px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2563EB]">
            {copy.metaAds.eyebrow}
          </p>
          <h2 className="mt-6 text-[34px] font-medium leading-[1.08] tracking-[-0.045em] text-[#121826] sm:text-[48px]">{copy.metaAds.title}</h2>
          <p className="mt-5 text-[15px] leading-7 text-[#667085] sm:text-[17px]">{copy.metaAds.subtitle}</p>

          <div className="mt-8 space-y-5">
            {copy.metaAds.points.map((point, index) => (
              <div key={point.title} className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-white text-[13px] font-semibold text-[#5423E7] shadow-sm">{index + 1}</span>
                <div><h3 className="text-[16px] font-semibold text-[#121826]">{point.title}</h3><p className="mt-1 text-[13px] leading-6 text-[#667085]">{point.description}</p></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
