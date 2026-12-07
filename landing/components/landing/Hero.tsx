"use client";

import Image from "next/image";
import { ArrowRightIcon } from "../auth/AuthIcons";
import Button from "../common/Button";
import heroBackground from "../../public/hero/merchant-studio.png";
import { toStaticHref } from "../../shared/lib/static-export";
import { getLandingCopy } from "../../shared/lib/landing-copy";
import { useLandingLanguage } from "../../shared/lib/use-landing-language";

type HeroProps = {
  storeHref?: string;
};

export default function Hero({
  storeHref = toStaticHref("/themes"),
}: HeroProps) {
  const language = useLandingLanguage();
  const copy = getLandingCopy(language);

  return (
    <section
      aria-labelledby="landing-hero-title"
      className="relative isolate overflow-hidden bg-[#21172F] text-white"
    >
      <Image
        src={heroBackground}
        alt=""
        fill
        priority
        sizes="100vw"
        className="pointer-events-none -z-20 object-cover object-[65%_center] lg:object-center"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(28,18,45,0.96)_0%,rgba(35,22,54,0.88)_35%,rgba(39,25,57,0.5)_65%,rgba(39,25,57,0.22)_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgba(28,18,45,0.86)_0%,transparent_50%)]"
      />

      <div className="mx-auto flex min-h-dvh max-w-[1440px] flex-col justify-center px-6 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-28 sm:px-10 lg:px-16 lg:pb-12 lg:pt-24 xl:px-20">
        <div className="max-w-[760px]">
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#D7C6F3] sm:text-sm">
            <span aria-hidden="true" className="h-px w-8 bg-[var(--landing-primary,#6D28D9)]" />
            {copy.hero.eyebrow}
          </p>

          <h1
            id="landing-hero-title"
            className={language === "bn"
              ? "mt-7 text-[clamp(2rem,4vw,3.75rem)] font-semibold leading-[1.35] tracking-normal"
              : "mt-7 text-[clamp(2.75rem,6.6vw,6.5rem)] font-semibold leading-[1.06] tracking-[-0.045em]"
            }
          >
            <span className="block text-[#D4BDF2]">{copy.hero.titleFirst}</span>
            <span className="mt-1 block text-white">{copy.hero.titleSecond}</span>
          </h1>

          <p className={language === "bn"
              ? "mt-6 max-w-[560px] text-base font-medium leading-8 text-[#E5DDEB] sm:text-lg"
              : "mt-7 max-w-[560px] text-lg font-medium leading-relaxed text-[#E5DDEB] sm:text-xl sm:leading-8"
            }>
            {copy.hero.subtitle}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-5 sm:mt-10">
            <Button
              href={storeHref}
              variant="unstyled"
              className="min-h-14 gap-5 rounded-xl bg-[var(--landing-primary,#6D28D9)] px-7 py-4 text-base font-semibold text-white shadow-lg shadow-black/15 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--landing-primary,#6D28D9)]"
              iconRight={<ArrowRightIcon className="h-5 w-5" />}
            >
              {copy.hero.cta}
            </Button>
            <Button
              href={toStaticHref("/themes")}
              variant="unstyled"
              className="gap-3 rounded-none border-b border-white/40 py-2 text-base font-medium text-white hover:border-[var(--landing-primary,#6D28D9)] hover:text-[var(--landing-primary,#6D28D9)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              iconRight={<ArrowRightIcon className="h-4 w-4" />}
            >
              {copy.hero.demo}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
