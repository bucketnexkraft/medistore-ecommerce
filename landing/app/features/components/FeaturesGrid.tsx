"use client";

import FeatureCard from "./FeatureCard";
import { getLandingCopy } from "../../../shared/lib/landing-copy";
import { useLandingLanguage } from "../../../shared/lib/use-landing-language";

const artwork = ["storefront", "tracking", "payments", "inventory", "warehouse", "delivery", "customers", "analytics", "suppliers"] as const;

export default function FeaturesGrid() {
  const copy = getLandingCopy(useLandingLanguage());

  return (
    <section aria-label={copy.featuresPage.title} className="bg-[#FCFBF7] px-6 pb-16 sm:px-8 sm:pb-20 lg:px-12">
      <div className="mx-auto grid max-w-[1280px] gap-5 md:grid-cols-2 lg:gap-6 xl:grid-cols-3">
        {copy.featuresPage.cards.map((card, index) => (
          <FeatureCard key={card.title} title={card.title} description={card.description} artwork={"/feature-icons/" + artwork[index] + ".svg"} />
        ))}
      </div>
    </section>
  );
}
