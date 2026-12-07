"use client";

import Image from "next/image";
import { getLandingCopy } from "../../shared/lib/landing-copy";
import { useLandingLanguage } from "../../shared/lib/use-landing-language";
import { toStaticHref } from "../../shared/lib/static-export";

export default function Blog() {
  const copy = getLandingCopy(useLandingLanguage());

  return (
    <section className="bg-white py-5 sm:py-8 md:py-12 lg:py-16 xl:py-[100px] px-4 lg:px-6 2xl:px-[60px]">
      {copy.blog.sections.map((section, index) => {
        const isReversed = index % 2 === 1;
        const imageSrc =
          index === 0 ? "/sales-channels/sales-channels.png" : index === 1 ? "/pos-feature/pos-feature.png" : "/Blog/blog.jpg";

        return (
          <div key={`${section.titleLines}-${index}`} className="mb-[clamp(40px,5.21vw,100px)] last:mb-0">
            <div className="mx-auto max-w-[1920px]">
              <div className="grid lg:grid-cols-2">
                <article
                  className={`justify-center overflow-hidden rounded-[16px] mb-6 gl:mb-0 ${
                    isReversed ? "lg:order-2 lg:justify-end" : "lg:order-1 lg:justify-start"
                  }`}
                >
                  <Image
                    src={imageSrc}
                    alt={section.titleLines}
                    width={877}
                    height={836}
                    className="w-full object-cover"
                  />
                </article>

                <div
                  className={`justify-center ${
                    isReversed ? "lg:order-1 lg:justify-start" : "lg:order-2 lg:justify-start lg:ml-[4vw] xl:ml-[5vw] 2xl:ml-[7.03vw]"
                  }`}
                >
                  <h2 className="max-w-[43rem] text-[clamp(30px,5vw,56px)] font-medium leading-[1.14] tracking-[-0.01em] text-[#000000]">
                    {section.titleLines}
                  </h2>

                  <a
                    href={toStaticHref("/themes")}
                    className="mt-8 inline-flex items-center rounded-full bg-[#6530F3] px-5 py-3 text-xs font-medium text-white transition hover:bg-[#5421DF] sm:text-sm"
                  >
                    {section.buttonLabel}
                  </a>

                  <div className="mt-12 space-y-8">
                    {section.points.map((point) => (
                      <article key={point.title}>
                        <h3 className="text-[24px] font-medium leading-[1.33] tracking-[-0.03em] text-[#000000]">
                          {point.title}
                        </h3>

                        <p className="mt-2.5 max-w-[36rem] text-[18px] leading-[1.33] tracking-[-0.04em] text-[#000000]">
                          {point.description}
                        </p>
                      </article>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
}
