import type { Metadata } from "next";
import { Suspense } from "react";
import PricingPageClient, { PricingPageSkeleton } from "./components/PricingPageClient";
import Cta from "../../components/landing/Cta";
import { getLandingLanguageFromServer } from "../../shared/lib/landing-language-server";
import { fetchLandingBrandSettings } from "../../shared/lib/landing-settings";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await fetchLandingBrandSettings();
  const brandLabel = String(settings?.brand_label || "e-Nex").trim() || "e-Nex";

  return {
    title: `Pricing | ${brandLabel}`,
    description: `Pricing plans for ${brandLabel}.`,
  };
}

export default async function PricingPage() {
  const initialLanguage = await getLandingLanguageFromServer();

  return (
    <>
      <Suspense fallback={<PricingPageSkeleton />}>
        <PricingPageClient initialLanguage={initialLanguage} />
      </Suspense>
      <Cta initialLanguage={initialLanguage} />
    </>
  );
}
