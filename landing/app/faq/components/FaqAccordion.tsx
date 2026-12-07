"use client";

import FaqItem from "./FaqItem";
import { getLandingCopy } from "../../../shared/lib/landing-copy";
import type { LandingLanguage } from "../../../shared/lib/landing-language";
import { useLandingLanguage } from "../../../shared/lib/use-landing-language";

export default function FaqAccordion({ initialLanguage }: { initialLanguage?: LandingLanguage }) {
  const copy = getLandingCopy(useLandingLanguage(initialLanguage));

  return (
    <div className="mx-auto mt-10 flex max-w-[960px] flex-col gap-4 lg:mt-12">
      {copy.faq.items.map((item, index) => (
        <FaqItem key={item.question} question={item.question} answer={item.answer} number={index + 1} defaultOpen={index === 0} />
      ))}
    </div>
  );
}
