"use client";

import Image from "next/image";
import { useRef } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { getLandingCopy } from "../../shared/lib/landing-copy";
import {
  type LandingLanguage,
} from "../../shared/lib/landing-language";
import { useLandingLanguage } from "../../shared/lib/use-landing-language";

type BrandsProps = {
  initialLanguage?: LandingLanguage;
};

export default function Brands({ initialLanguage }: BrandsProps) {
  const copy = getLandingCopy(useLandingLanguage(initialLanguage));
  const brandImages = [
    "/brand/brand-image-1.jpg",
    "/brand/brand-image-2.jpg",
    "/brand/brand-image-3.jpg",
    "/brand/brand-image-1.jpg",
    "/brand/brand-image-2.jpg",
  ];
  const slides = copy.brands.names.map((name, index) => ({ name, image: brandImages[index] }));
  const sliderRef = useRef<HTMLDivElement>(null);
  const moveSlider = (amount: number) => {
    sliderRef.current?.scrollBy({ left: amount, behavior: "smooth" });
  };

  return (
    <section className="bg-white px-4 py-[clamp(52px,6vw,88px)] sm:px-6">
      <div className="mx-auto max-w-[1150px] text-center">
        <p className="inline-flex rounded-full border border-[#D8E3F4] bg-[#F8FAFD] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#667085]">
          {copy.brands.eyebrow}
        </p>
        <h2 className="mx-auto mt-5 max-w-[720px] text-[32px] font-medium leading-[1.1] tracking-[-0.045em] text-[#121826] sm:text-[46px]">
          {copy.brands.title}
        </h2>
        <p className="mx-auto mt-4 max-w-[570px] text-[15px] leading-7 text-[#667085] sm:text-[16px]">
          {copy.brands.subtitle}
        </p>

        <div className="relative mt-9 px-10 sm:px-12">
          <button
            type="button"
            aria-label="Move brands left"
            onClick={() => moveSlider(-300)}
            className="absolute left-0 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#E7E5E4] bg-white text-[#5423E7] shadow-[0_5px_15px_rgba(30,25,45,0.08)] transition hover:border-[#C4B5FD] hover:bg-[#F4ECFF]"
          >
            <FiChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Move brands right"
            onClick={() => moveSlider(300)}
            className="absolute right-0 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#E7E5E4] bg-white text-[#5423E7] shadow-[0_5px_15px_rgba(30,25,45,0.08)] transition hover:border-[#C4B5FD] hover:bg-[#F4ECFF]"
          >
            <FiChevronRight className="h-4 w-4" />
          </button>
          <div ref={sliderRef} className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {slides.map((slide) => (
              <article key={slide.name} className="group relative h-[150px] w-[230px] shrink-0 snap-start overflow-hidden rounded-[16px] border border-[#E7E5E4] bg-[#F8FAFD] shadow-[0_8px_22px_rgba(30,25,45,0.04)] transition duration-200 hover:-translate-y-1 hover:border-[#C4B5FD] hover:shadow-[0_14px_28px_rgba(30,25,45,0.08)] sm:h-[170px] sm:w-[260px]">
                <div className="absolute inset-0 overflow-hidden">
                  <Image src={slide.image} alt={slide.name} fill sizes="260px" className="object-cover transition duration-500 group-hover:scale-105" />
                </div>
                <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-[#121826]/80 via-[#121826]/35 to-transparent px-4 pb-4 pt-12">
                  <span className="text-[14px] font-bold tracking-[-0.03em] text-white sm:text-[15px]">{slide.name}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
