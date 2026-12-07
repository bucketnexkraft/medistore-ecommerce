"use client";

import Image from "next/image";
import { ArrowRightIcon } from "../auth/AuthIcons";
import Button from "../common/Button";
import { toStaticHref } from "../../shared/lib/static-export";
import { getLandingCopy } from "../../shared/lib/landing-copy";
import { useLandingLanguage } from "../../shared/lib/use-landing-language";

export default function Choose() {
  const copy = getLandingCopy(useLandingLanguage());

  return (
    <section className="bg-white px-5 py-10 sm:px-8 sm:py-12 md:px-10 md:py-16 lg:px-12 lg:py-20 xl:px-[70px] xl:py-[100px]">
      <div className="mx-auto max-w-[1920px]">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-start lg:gap-12">
          <div className="max-w-[48rem]">
            <h2 className="text-[38px] font-medium leading-[1.08] tracking-[-0.04em] text-[#141414] sm:text-[56px] sm:font-medium sm:leading-[1.14] sm:tracking-[-0.01em] sm:text-[#000000]">
              {copy.choose.title}
            </h2>
          </div>

          <div className="max-w-[25rem] lg:justify-self-end">
            <p className="text-sm leading-7 tracking-[-0.02em] text-[#5E5F66] sm:text-[18px] sm:leading-[1.33] sm:tracking-[-0.04em] sm:text-[#000000]">
              {copy.choose.subtitle}
            </p>

            <Button
              href={toStaticHref("/themes")}
              variant="cta-purple"
              className="mt-6"
              iconRight={<ArrowRightIcon className="h-4 w-4" />}
            >
              {copy.choose.cta}
            </Button>
          </div>
        </div>

        <div className="mt-12 grid gap-4 xl:grid-cols-4">
          <article className="col-span-2 overflow-hidden rounded-[18px] border border-black/6 bg-white shadow-[0_18px_40px_rgba(21,25,40,0.08)]">
            <div className="bg-linear-to-b from-[#FFD9C5] to-[#FFA069] p-5 sm:p-7">
              <Image
                src="/Choose/Choose-1.png"
                alt={copy.choose.headline}
                width={980}
                height={640}
                className="w-full object-cover"
              />
            </div>

            <div className="grid gap-6 px-6 py-7 sm:px-8 lg:grid-cols-2 lg:items-start">
              <h3 className="max-w-[18rem] text-[24px] font-medium leading-[1.33] tracking-[-0.03em] text-[#000000]">
                {copy.choose.headline}
              </h3>

              <p className="max-w-[21rem] text-[16px] font-normal leading-[1.5] tracking-[-0.05em] text-[#000000]">
                {copy.choose.description}
              </p>
            </div>
          </article>

          <article className="overflow-hidden rounded-[18px] bg-[#AAD8FF] p-5 sm:p-7">
            <Image
              src="/Choose/Choose-2.png"
              alt={copy.choose.subtitle}
              width={520}
              height={980}
              className="h-full w-full object-cover"
            />
          </article>

          <article className="overflow-hidden rounded-[18px] bg-[#5A241C]">
            <Image
              src="/Choose/Choose-3.png"
              alt={copy.choose.title}
              width={520}
              height={980}
              className="h-full w-full object-cover"
            />
          </article>
        </div>
      </div>
    </section>
  );
}
