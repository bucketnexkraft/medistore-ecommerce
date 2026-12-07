"use client";

import Image from "next/image";
import { getLandingCopy } from "../../shared/lib/landing-copy";
import { useLandingLanguage } from "../../shared/lib/use-landing-language";

export default function Analytics() {
  const copy = getLandingCopy(useLandingLanguage());
  const sliderCards = copy.analytics.cards.map((card, index) => ({
    ...card,
    image:
      index === 0
        ? "/Analytics/analytics-1.png"
        : index === 1
          ? "/Analytics/analytics-2.png"
          : "/Analytics/analytics-3.png",
  }));
  const repeatedCards = [...sliderCards, ...sliderCards];

  return (
    <section className="overflow-hidden bg-linear-to-b from-[#FBFCFE] to-[#E3ECFC] pb-16 pt-10 sm:pb-20 sm:pt-12 md:pb-24 md:pt-16 lg:pb-32 lg:pt-20 xl:pb-[150px] xl:pt-[90px]">
      <div className="mx-auto max-w-[1920px]">
        <div className="mx-auto px-5 sm:px-8 lg:px-12 xl:px-[70px] 2xl:px-[90px]">
          <h2 className="max-w-[760px] text-[28px] sm:text-[34px] font-medium leading-[1.08] tracking-[-0.04em] text-black sm:text-[44px] xl:text-[56px]">
            {copy.analytics.title}
          </h2>
        </div>

        <div className="mt-16 overflow-hidden">
          <div className="analytics-slider-track flex w-max gap-8">
            {repeatedCards.map((card, index) => (
              <article
                key={`${card.domain}-${index}`}
                className="grid w-[720px] shrink-0 grid-cols-[minmax(0,1fr)_310px] gap-8 rounded-[14px] bg-white p-5 shadow-[0_18px_46px_rgba(17,24,39,0.06)] sm:w-[780px] sm:p-6"
              >
                <div className="flex min-w-0 flex-col">
                  <span className="inline-flex w-fit items-center rounded-full bg-[#FFCDBD] px-3 py-1.5 text-[14px] font-normal leading-[1.57] text-black">
                    {card.domain}
                  </span>

                  <p className="mt-8 max-w-[310px] text-[16px] leading-[1.5] text-black">
                    &quot;{card.quote}&quot;
                  </p>

                  <p className="mt-auto text-[14px] font-semibold leading-[1.57] text-black">
                    {card.author}
                    <span className="font-normal text-[#5A5A59]">, {card.role}</span>
                  </p>
                </div>

                <div className="overflow-hidden rounded-[2px] bg-[#F5F7FB]">
                  <Image
                    src={card.image}
                    alt={card.domain}
                    width={312}
                    height={312}
                    className="h-full w-full object-cover"
                  />
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
