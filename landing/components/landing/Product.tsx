"use client";

import Image from "next/image";
import { getLandingCopy } from "../../shared/lib/landing-copy";
import { useLandingLanguage } from "../../shared/lib/use-landing-language";

export default function Product() {
  const copy = getLandingCopy(useLandingLanguage());

  return (
    <section className="bg-white">
      <div className="mx-auto w-full max-w-[1920px] px-5 py-10 sm:px-8 sm:py-16 lg:px-12 lg:py-20 xl:px-[70px] xl:py-[100px] 2xl:px-[90px]">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          <h2 className="text-[28px] sm:text-[36px] font-medium leading-[1.14] tracking-[-0.01em] text-[#000000] sm:text-[56px]">
              {copy.product.title}
            </h2>

          <div className="lg:max-w-[435px] lg:justify-self-end lg:pt-4">
            <p className="text-[18px] leading-[1.33] tracking-[-0.04em] text-[#000000]">
              {copy.product.subtitle}
            </p>
          </div>
        </div>

        <div className="mt-12 grid gap-4 lg:grid-cols-2 lg:gap-6">
          <article className="rounded-[18px]">
            <Image
              src="/product/product-1.png"
              alt={copy.product.title}
              width={884}
              height={730}
              className="w-full object-cover"
            />
          </article>

          <div className="grid gap-4 sm:grid-cols-2 lg:gap-6">
            {copy.product.cards.map((card, index) => (
              <article
                key={card.title}
                className={`relative rounded-[18px] bg-[#EFF4FD] px-6 py-9 ${
                  index === 3 ? "flex h-full flex-col overflow-hidden" : "flex h-full flex-col"
                }`}
              >
                {index === 3 ? (
                  <div className="absolute right-4 sm:right-5 -top-10 hidden 2xl:flex">
                    <Image
                      src="/product/product-2.png"
                      alt={card.title}
                      width={305}
                      height={171}
                      className="object-contain"
                    />
                  </div>
                ) : null}

                <div className={index === 3 ? "mt-auto max-w-[235px]" : "flex h-full flex-col"}>
                  <h3 className="text-[24px] font-medium leading-[1.33] tracking-[-0.03em] text-[#000000]">
                    {card.title}
                  </h3>

                  <p
                    className={`mt-4 text-[18px] font-normal leading-[1.33] tracking-[-0.04em] text-[#000000] ${
                      index === 3 ? "" : "mt-auto"
                    }`}
                  >
                    {card.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
