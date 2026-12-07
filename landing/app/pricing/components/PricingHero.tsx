"use client";

import { usePathname } from "next/navigation";
import { getLandingCopy } from "../../../shared/lib/landing-copy";
import type { LandingLanguage } from "../../../shared/lib/landing-language";
import { useLandingLanguage } from "../../../shared/lib/use-landing-language";

type PricingHeroProps = {
  billingPeriod: "monthly" | "yearly";
  onBillingPeriodChange: (period: "monthly" | "yearly") => void;
  initialLanguage?: LandingLanguage;
};

export default function PricingHero({
  billingPeriod,
  onBillingPeriodChange,
  initialLanguage,
}: PricingHeroProps) {
  const language = useLandingLanguage(initialLanguage);
  const copy = getLandingCopy(language);
  const pathname = usePathname();
  const isPricingPage = pathname?.replace(/\/$/, "") === "/pricing";
  const Heading = isPricingPage ? "h1" : "h2";
  const titleLead = language === "bn" ? "আপনার ব্যবসার সঙ্গে" : "Plans that";
  const titleAccent = language === "bn" ? "বড় হওয়া প্ল্যান" : "grow with your business";
  const subtitle = language === "bn"
    ? "আপনার স্টোর চালু করতে, ম্যানেজ করতে ও বড় করতে সঠিক প্ল্যান বেছে নিন।"
    : "Choose the right plan to launch, manage and grow your store.";

  return (
    <section className={`bg-[#FCFBF7] px-6 pb-8 sm:px-8 lg:pb-10 ${isPricingPage ? "pt-32 lg:pt-40" : "pt-16 sm:pt-20"}`}>
      <div className="mx-auto max-w-[960px] text-center">
        <Heading className="text-[clamp(2rem,3.5vw,3rem)] font-semibold leading-[1.4] tracking-normal text-[#21172F]">
          {titleLead}{" "}
          <span className="text-[var(--landing-primary)]">{titleAccent}</span>
        </Heading>
        <p className="mx-auto mt-4 max-w-[760px] text-base leading-7 text-[#667085] sm:text-lg sm:leading-8">
          {subtitle}
        </p>

        <div
          role="group"
          aria-label={language === "bn" ? "বিলিং সময়কাল" : "Billing period"}
          className="relative mx-auto mt-7 grid w-full max-w-[280px] grid-cols-2 rounded-2xl border border-[#E4DDED] bg-[#F0EBF6] p-1"
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-1 left-1 top-1 w-[calc(50%_-_4px)] rounded-xl bg-[var(--landing-primary)] shadow-[0_3px_8px_rgba(109,40,217,0.18)] transition-transform duration-300 motion-reduce:transition-none ${billingPeriod === "yearly" ? "translate-x-full" : "translate-x-0"}`}
          />
          {(["monthly", "yearly"] as const).map((period) => (
            <button
              key={period}
              type="button"
              aria-pressed={billingPeriod === period}
              onClick={() => onBillingPeriodChange(period)}
              className={`relative z-10 min-h-11 cursor-pointer rounded-xl px-5 py-2 text-sm font-semibold leading-6 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--landing-primary)] motion-reduce:transition-none sm:text-base ${
                billingPeriod === period ? "text-white" : "text-[#6B6276] hover:text-[#21172F]"
              }`}
            >
              {copy.pricing[period]}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
