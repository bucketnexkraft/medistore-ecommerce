"use client";

import Image from "next/image";
import { ArrowRightIcon } from "../auth/AuthIcons";
import heroBackground from "../../public/hero/merchant-studio.png";
import { getLandingCopy } from "../../shared/lib/landing-copy";
import type { LandingLanguage } from "../../shared/lib/landing-language";
import { useLandingLanguage } from "../../shared/lib/use-landing-language";

type SupportProps = { initialLanguage?: LandingLanguage };

export default function Support({ initialLanguage }: SupportProps) {
  const language = useLandingLanguage(initialLanguage);
  const copy = getLandingCopy(language);

  return (
    <section id="support" aria-labelledby="landing-support-title" className="relative isolate overflow-hidden bg-[#21172F] text-white">
      <Image src={heroBackground} alt="" fill sizes="100vw" className="pointer-events-none -z-20 object-cover object-[65%_center]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(28,18,45,0.92),rgba(35,22,54,0.8),rgba(28,18,45,0.86))]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(0deg,#0D0C12_0%,rgba(33,23,47,0.2)_75%)]" />

      <div className="mx-auto max-w-[1280px] px-6 py-10 text-center sm:px-10 sm:py-12 lg:px-12">
        <h2 id="landing-support-title" className="mx-auto max-w-[760px] text-[clamp(1.5rem,2.8vw,2.5rem)] font-semibold leading-[1.35] tracking-normal">
          {language === "bn" ? "সাহায্য প্রয়োজন? " : "Need a hand? "}
          <span className="text-[#D4BDF2]">
            {language === "bn" ? "পাশে আছি।" : "We’re here."}
          </span>
        </h2>
        <p className="mx-auto mt-3 max-w-[680px] text-sm leading-6 text-[#E0D7E9] sm:text-base sm:leading-7">
          {language === "bn" ? "আপনার স্টোর নিয়ে কথা বলুন আমাদের সাথে।" : "Let’s talk about your store."}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <a href="tel:+8801763608800" className="inline-flex min-h-11 items-center justify-center gap-3 rounded-lg bg-[var(--landing-primary)] px-5 py-2.5 text-base font-semibold text-white shadow-[0_8px_30px_rgba(109,40,217,0.25)] transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
            {copy.support.contact.phone}
            <ArrowRightIcon className="h-4 w-4" />
          </a>
          <a href="https://wa.me/8801763608800" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center gap-3 rounded-lg border border-white/25 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-white/50 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
            WhatsApp <ArrowRightIcon className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
