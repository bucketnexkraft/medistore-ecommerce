"use client";

import { Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import PricingHero from "./PricingHero";
import PricingPanel from "./PricingPanel";
import type { LandingLanguage } from "../../../shared/lib/landing-language";

type BillingPeriod = "monthly" | "yearly";

type PricingPageClientProps = {
  initialLanguage: LandingLanguage;
};

export function PricingPageSkeleton() {
  return (
    <div className="bg-[#FCFBF7] px-4 pb-24 pt-32 lg:px-8 lg:pb-32 lg:pt-40">
      <div className="mx-auto max-w-[1440px] animate-pulse">
        <div className="mx-auto max-w-[680px] text-center">
          <div className="mx-auto h-12 w-4/5 rounded-full bg-[#E7E1D8] sm:h-14" />
          <div className="mx-auto mt-5 h-5 w-full rounded-full bg-[#E7E1D8]" />
          <div className="mx-auto mt-2 h-5 w-4/5 rounded-full bg-[#E7E1D8]" />
          <div className="mx-auto mt-7 h-12 w-56 rounded-full bg-[#E7E1D8]" />
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-[450px] rounded-2xl bg-white ring-1 ring-[#E5E7EB]" />
          ))}
        </div>
      </div>
    </div>
  );
}

function PricingPageContent({ initialLanguage }: PricingPageClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const billingPeriod: BillingPeriod =
    searchParams.get("billing") === "yearly" ? "yearly" : "monthly";

  const handleBillingPeriodChange = (period: BillingPeriod) => {
    const nextParams = new URLSearchParams(searchParams.toString());
    nextParams.set("billing", period);

    router.replace(`${pathname}?${nextParams.toString()}`, { scroll: false });
  };

  return (
    <>
      <PricingHero
        billingPeriod={billingPeriod}
        onBillingPeriodChange={handleBillingPeriodChange}
        initialLanguage={initialLanguage}
      />
      <PricingPanel billingPeriod={billingPeriod} initialLanguage={initialLanguage} />
    </>
  );
}

export default function PricingPageClient({ initialLanguage }: PricingPageClientProps) {
  return (
    <Suspense fallback={<PricingPageSkeleton />}>
      <PricingPageContent initialLanguage={initialLanguage} />
    </Suspense>
  );
}
