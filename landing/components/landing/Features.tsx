"use client";

import Image from "next/image";
import { useEffect, useId, useRef } from "react";
import { getLandingCopy } from "../../shared/lib/landing-copy";
import { useLandingLanguage } from "../../shared/lib/use-landing-language";

const featureImages = [
  "/journey/subscription.svg",
  "/journey/store.svg",
  "/journey/organize.svg",
  "/journey/sales.svg",
] as const;

export default function Features() {
  const language = useLandingLanguage();
  const copy = getLandingCopy(language);
  const journeyId = useId();
  const listRef = useRef<HTMLOListElement>(null);
  const steps = copy.features.steps;
  const [titleLead, titleAccent] = copy.features.title.split(" - ");
  const stepLabel = language === "bn" ? "ধাপ" : "Step";

  useEffect(() => {
    const list = listRef.current;
    if (!list || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const animations: Animation[] = [];
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animations.push(entry.target.animate([
          { opacity: 0.6, transform: "translateY(18px)" },
          { opacity: 1, transform: "translateY(0)" },
        ], { duration: 600, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }));
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.15 });
    Array.from(list.children).forEach((card) => observer.observe(card));
    return () => {
      observer.disconnect();
      animations.forEach((animation) => animation.cancel());
    };
  }, []);

  return (
    <section id="features" aria-labelledby={journeyId + "-title"} className="bg-[#F2EDF8] px-6 py-16 sm:px-8 sm:py-20 lg:px-12">
      <div className="mx-auto max-w-[1280px]">
        <div className="mx-auto max-w-[900px] text-center">
          <p className="text-xs font-semibold tracking-[0.12em] text-[var(--landing-primary)]">
            {language === "bn" ? "আপনার স্টোরের যাত্রা" : "YOUR STORE, STEP BY STEP"}
          </p>
          <h2 id={journeyId + "-title"} className="mt-4 text-[clamp(2rem,3.5vw,3rem)] font-semibold leading-[1.4] tracking-normal text-[#21172F]">
            {titleLead}{" "}<span className="text-[var(--landing-primary)]">{titleAccent}</span>
          </h2>
          <p className="mx-auto mt-4 max-w-[760px] text-base leading-7 text-[#667085] sm:text-lg sm:leading-8">
            {copy.features.subtitle}
          </p>
        </div>

        <ol ref={listRef} aria-label={language === "bn" ? "স্টোর চালুর ধাপসমূহ" : "Store launch steps"} className="mt-10 grid gap-5 lg:mt-12 lg:grid-cols-2 lg:gap-6">
          {steps.map((step, index) => (
            <li key={step.step} className="group relative overflow-hidden rounded-[24px] border border-[#E7E0ED] bg-white shadow-[0_8px_28px_rgba(33,23,47,0.03)] transition-[border-color,box-shadow] duration-300 hover:border-[#C9B8E7] hover:shadow-[0_12px_32px_rgba(58,32,94,0.07)] motion-reduce:transition-none">
              <article aria-labelledby={journeyId + "-step-" + index} className="grid h-full sm:grid-cols-5">
                <div className={"relative z-10 flex flex-col px-6 pb-6 pt-7 sm:col-span-3 sm:px-7 sm:py-8 " + (index % 2 === 1 ? "sm:order-2" : "")}>
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E3D9F2] bg-[#F4EFFB] text-sm font-semibold text-[var(--landing-primary)]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="text-xs font-semibold tracking-[0.08em] text-[#8C7D9E]">
                      {stepLabel} {index + 1} / {steps.length}
                    </span>
                    <span aria-hidden="true" className="h-px flex-1 bg-[#EAE3F1]" />
                  </div>
                  <h3 id={journeyId + "-step-" + index} className="mt-5 text-[1.375rem] font-semibold leading-[1.4] text-[#21172F] sm:text-2xl">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-[15px] leading-7 text-[#667085]">
                    {step.description}
                  </p>
                  <div aria-hidden="true" className="mt-auto flex gap-1.5 pt-6">
                    {steps.map((_, marker) => (
                      <span key={marker} className={"h-1 w-7 rounded-full " + (marker <= index ? "bg-[#B79DDC]" : "bg-[#EEE8F5]")} />
                    ))}
                  </div>
                </div>
                <div className={"relative flex items-center justify-center overflow-hidden bg-[#F5F2FA] px-2 py-4 sm:col-span-2 sm:py-6 " + (index % 2 === 1 ? "sm:order-1" : "")}>
                  <span aria-hidden="true" className="absolute right-3 top-2 text-7xl font-semibold leading-none text-[#E8E0F2] sm:text-8xl">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <Image src={featureImages[index]} alt="" width={640} height={420} sizes="(max-width: 639px) 85vw, (max-width: 1023px) 35vw, 250px" className="relative h-[190px] w-full object-contain transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none sm:h-[230px]" />
                </div>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
