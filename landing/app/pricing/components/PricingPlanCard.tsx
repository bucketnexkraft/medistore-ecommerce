import { useState, type MouseEvent } from "react";
import { FiArrowRight, FiCheck, FiX } from "react-icons/fi";

type PricingPlanFeature = {
  enabled: boolean;
  highlighted?: boolean;
  label: string;
};

type PricingPlanCardProps = {
  billingLabel: string;
  ctaLabel: string;
  description: string;
  discountLabel?: string;
  featureIntro: string;
  features: readonly PricingPlanFeature[];
  href: string;
  isPrimary?: boolean;
  isCurrent?: boolean;
  name: string;
  language?: "en" | "bn";
  originalPrice?: string;
  onCtaClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  price: string;
};

function CheckIcon() {
  return <FiCheck aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#7C3AED]" />;
}

function CrossIcon() {
  return <FiX aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C1C]" />;
}

function ArrowIcon({ isPrimary }: { isPrimary: boolean }) {
  return <FiArrowRight aria-hidden="true" className={`h-4 w-4 ${isPrimary ? "text-white" : "text-[#4B5563]"}`} />;
}

export default function PricingPlanCard({
  billingLabel,
  ctaLabel,
  description,
  discountLabel,
  features,
  href,
  isPrimary = false,
  isCurrent = false,
  name,
  language = "en",
  originalPrice,
  onCtaClick,
  price,
}: PricingPlanCardProps) {
  const [isRedirecting, setIsRedirecting] = useState(false);
  const orderedFeatures = [
    ...features.slice(0, 4),
    ...features.slice(4).filter((feature) => feature.enabled),
    ...features.slice(4).filter((feature) => !feature.enabled),
  ];
  const visibleFeatures = orderedFeatures.slice(0, 6);

  const handleCtaClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onCtaClick?.(event);

    // Auth-modal clicks prevent navigation. They must not leave the card
    // stuck in its redirecting state after the modal is closed.
    setIsRedirecting(!event.defaultPrevented);
  };

  return (
    <article
      className={`relative flex h-full min-h-[450px] flex-col rounded-2xl border p-5 shadow-[0_8px_24px_rgba(17,24,39,0.04)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_32px_rgba(17,24,39,0.09)] ${
        isPrimary
          ? "border-[#7C3AED] bg-[#F6F1FF] ring-1 ring-[#7C3AED]/15"
          : "border-[#E5E7EB] bg-white"
      }`}
    >
      {isPrimary && (
        <span className="absolute right-5 top-5 rounded-full bg-[#7C3AED] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
          Most popular
        </span>
      )}
      <div>
        <h2 className="max-w-[75%] text-[24px] font-semibold leading-tight tracking-[-0.03em] text-[#212124]">
          {name}
        </h2>

        <p className="mt-2 line-clamp-2 max-w-[26rem] text-[14px] leading-[1.5] tracking-[-0.01em] text-[#4B5563]">
          {description}
        </p>

        <div className="mt-4 border-t border-[#E5E7EB] pt-4">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            {originalPrice && (
              <span className="text-[16px] font-medium text-[#9CA3AF] line-through">
                {originalPrice}
              </span>
            )}
            <span className="whitespace-nowrap text-[30px] font-semibold leading-tight tracking-[-0.035em] text-[#212124]">
              {price}
            </span>
            <span className="text-[13px] leading-none text-[#6B7280]">
              {billingLabel}
            </span>
          </div>
        </div>
      </div>

      <p className="mt-5 text-[13px] font-semibold text-[#5B21B6]">
        {language === "bn" ? "সব ফ্রি টেমপ্লেট অন্তর্ভুক্ত" : "Includes all free templates"}
      </p>

      <ul className="mt-3 flex-1 space-y-2">
        {visibleFeatures.map((feature) => (
          <li key={feature.label} className="flex items-start gap-2.5">
            {feature.enabled ? <CheckIcon /> : <CrossIcon />}
            <span
              className={`text-[13px] leading-[1.45] tracking-[-0.01em] ${
                feature.highlighted
                  ? feature.enabled
                    ? "font-semibold text-[#5B21B6]"
                    : "font-semibold text-[#B91C1C]"
                  : feature.enabled
                    ? "text-[#374151]"
                    : "text-[#9CA3AF]"
              }`}
            >
              {feature.label}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-auto pt-5">
          <a
            href={href}
            onClick={(event) => {
              if (isCurrent) {
                event.preventDefault();
                return;
              }
              handleCtaClick(event);
            }}
            aria-busy={isRedirecting}
            className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-[14px] font-semibold leading-none transition ${
          isCurrent ? "cursor-default bg-[#F3F4F6] text-[#4B5563] ring-1 ring-[#D1D5DB]" : ""
        } ${
          isRedirecting ? "cursor-wait opacity-80" : ""
        } ${
          isPrimary
            ? "bg-[#7C3AED] text-white shadow-[0_12px_28px_rgba(124,58,237,0.24)] hover:bg-[#6D28D9]"
            : "bg-white text-[#212124] ring-1 ring-[#E5E7EB] hover:bg-[#F9FAFB]"
          }`}
        >
          {isCurrent ? (
            <span>Current plan</span>
          ) : isRedirecting ? (
            <>
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
              <span>Redirecting...</span>
            </>
          ) : (
            <>
              <span>{ctaLabel}</span>
              <span className="inline-flex transition-transform duration-200 group-hover:translate-x-0.5">
                <ArrowIcon isPrimary={isPrimary} />
              </span>
            </>
          )}
        </a>
      </div>
    </article>
  );
}
