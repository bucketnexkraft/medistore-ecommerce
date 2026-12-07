import Template from "./Template";
import Features from "./Features";
import Hero from "./Hero";
import type { LandingLanguage } from "../../shared/lib/landing-language";
import Process from "./Process";
import Support from "./Support";
import PricingPageClient from "../../app/pricing/components/PricingPageClient";

type LandingProps = {
  storeHref: string;
  initialLanguage: LandingLanguage;
};

export default function Home({ storeHref, initialLanguage }: LandingProps) {
  return (
    <>
      <Hero storeHref={storeHref} />
      <Template />
      <Process />
      <PricingPageClient initialLanguage={initialLanguage} />
      <Features />
      <Support initialLanguage={initialLanguage} />
    </>
  );
}
