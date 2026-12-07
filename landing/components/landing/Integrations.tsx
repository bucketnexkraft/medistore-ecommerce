"use client";

import { ArrowRightIcon } from "../auth/AuthIcons";
import Button from "../common/Button";
import { toStaticHref } from "../../shared/lib/static-export";
import { getLandingCopy } from "../../shared/lib/landing-copy";
import { useLandingLanguage } from "../../shared/lib/use-landing-language";

export default function Integrations() {
  const copy = getLandingCopy(useLandingLanguage());

  return (
    <section className="bg-white p-5 sm:p-8 md:p-12 lg:p-16 xl:p-[100px]">
      <div className="mx-auto max-w-[1920px]">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-start lg:gap-12">
          <div>
            <h2 className="text-[34px] font-medium leading-[1.14] tracking-[-0.01em] text-black sm:text-[56px]">
              {copy.integrations.title}
            </h2>
          </div>

          <div className="max-w-[520px] lg:justify-self-end">
            <p className="text-[18px] leading-[1.33] tracking-[-0.04em] text-black">
              {copy.integrations.subtitle}
            </p>

            <Button
              href={toStaticHref("/themes")}
              variant="cta-purple"
              className="mt-6"
              iconRight={<ArrowRightIcon className="h-4 w-4" />}
            >
              {copy.integrations.cta}
            </Button>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:mt-10 md:grid-cols-2 md:mt-12 md:gap-6 xl:grid-cols-3">
          {copy.integrations.cards.map((card) => (
            <article key={card.title} className="rounded-[18px] bg-[#EEF4FD] px-6 py-12">
              <h3 className="text-[24px] font-medium leading-[1.33] tracking-[-0.03em] text-black">
                {card.title}
              </h3>

              <p className="mt-12 max-w-[455px] text-[18px] leading-[1.33] tracking-[-0.04em] text-black sm:mt-20 md:mt-28">
                {card.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
