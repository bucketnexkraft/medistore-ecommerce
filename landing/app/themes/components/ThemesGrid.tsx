"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { MouseEvent } from "react";
import { useAuthModal } from "../../../components/auth/AuthModalProvider";
import {
  LANDING_AUTH_CHANGED_EVENT,
  persistLandingStoreSelection,
  readLandingAuth,
  readValidLandingAuth,
} from "../../../shared/lib/auth";
import { toStaticHref } from "../../../shared/lib/static-export";
import { formatLandingCurrencyAmount, useLandingCurrency, type LandingCurrency } from "../../../shared/lib/landing-currency";
import { getLandingCategoryLabel } from "../../../shared/lib/landing-category-copy";
import { getLandingCopy } from "../../../shared/lib/landing-copy";
import { useLandingLanguage } from "../../../shared/lib/use-landing-language";
import { appendPreviewCurrency } from "../../../shared/lib/preview-currency";

type ThemeCategory = {
  id: number;
  name: string;
};

type ThemeTemplateCategory = {
  id?: number | null;
  name?: string | null;
};

type ThemeTemplate = {
  id: number;
  template_name: string;
  short_description?: string | null;
  price?: string | number | null;
  original_price?: string | number | null;
  discounted_price?: string | number | null;
  template_type?: string | null;
  discount_amount?: string | number | null;
  discount_type?: string | null;
  plan_price?: string | number | null;
  plan_original_price?: string | number | null;
  plan_discount_amount?: string | number | null;
  plan_discount_type?: string | null;
  total_price?: string | number | null;
  original_total_price?: string | number | null;
  plan?: {
    id?: number | null;
    name?: string | null;
    price?: string | number | null;
    billing_period?: string | null;
  } | null;
  image_url?: string | null;
  demo_preview_url?: string | null;
  categories?: ThemeTemplateCategory[];
};

type ThemesGridProps = {
  templates: ThemeTemplate[];
  categories: ThemeCategory[];
  activeCategoryId: number | null;
  activeTemplateType: string;
  templateTypeOptions: Array<{ code: string; label: string }>;
  onTemplateTypeChange: (value: string) => void;
  searchTerm: string;
  isLoading?: boolean;
};

const fallbackImages = [
  "/themes/themes-1.png",
  "/themes/themes-2.png",
  "/themes/themes-3.png",
  "/themes/themes-4.png",
] as const;

type PendingPurchase = {
  template: ThemeTemplate;
  href: string;
};

function categoryMatchesTemplate(
  category: ThemeCategory,
  template: ThemeTemplate,
) {
  return (template.categories || []).some((templateCategory) => {
    if (templateCategory.id != null && templateCategory.id === category.id) {
      return true;
    }

    if (!templateCategory.name) {
      return false;
    }

    return templateCategory.name.toLowerCase() === category.name.toLowerCase();
  });
}

function buildPreviewHref(template: ThemeTemplate, currencyCode?: string) {
  if (template.demo_preview_url) {
    return appendPreviewCurrency(template.demo_preview_url, currencyCode);
  }

  const params = new URLSearchParams();
  params.set("templateId", String(template.id));
  params.set("templateName", template.template_name);

  if (template.short_description) {
    params.set("templateDescription", template.short_description);
  }

  return appendPreviewCurrency(toStaticHref(`/store/preview?${params.toString()}`), currencyCode);
}

function buildPurchaseHref(template: ThemeTemplate) {
  const params = new URLSearchParams();
  params.set("templateId", String(template.id));
  return toStaticHref(`/pricing?${params.toString()}`);
}

function formatMoney(value: string | number | null | undefined, currency?: LandingCurrency) {
  const amount = Number(value || 0);

  if (currency) {
    return formatLandingCurrencyAmount(amount, currency);
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(amount);
}

function isFreeTemplate(value?: string | null) {
  return ["FREE", "free"].includes(String(value || "").trim());
}

function getTemplateTypeLabel(value?: string | null, options: Array<{ code: string; label: string }> = []) {
  const normalized = String(value || "").trim();
  const option = options.find((item) => item.code === normalized || item.code.toUpperCase() === normalized.toUpperCase());
  if (option) return option.label;
  const labels: Record<string, string> = { FREE: "Free", PRMT: "Premium", PTSU: "Premium Single Use", free: "Free", paid: "Premium" };
  return labels[normalized] || labels[normalized.toUpperCase()] || normalized || "Premium";
}

export default function ThemesGrid({
  templates,
  categories,
  activeCategoryId,
  activeTemplateType,
  templateTypeOptions,
  onTemplateTypeChange,
  searchTerm,
  isLoading = false,
}: ThemesGridProps) {
  const { currency } = useLandingCurrency();
  const { openAuthModal } = useAuthModal();
  const language = useLandingLanguage();
  const copy = getLandingCopy(language);
  const freeActionLabel =
    copy.store.useTheme ||
    copy.templates.useTheme ||
    copy.templates.chooseTemplate ||
    "Use this template";

  const [pendingPurchase, setPendingPurchase] = useState<PendingPurchase | null>(null);
  const activeCategory = categories.find(
    (category) => category.id === activeCategoryId,
  );
  const normalizedSearch = searchTerm.trim().toLowerCase();

  const categoryFilteredTemplates = activeCategory
    ? templates.filter((template) =>
        categoryMatchesTemplate(activeCategory, template),
      )
    : templates;

  const typeFilteredTemplates = activeTemplateType === "all"
    ? categoryFilteredTemplates
    : categoryFilteredTemplates.filter((template) => {
        const templateType = String(template.template_type || "").trim();
        return templateType === activeTemplateType || templateType.toUpperCase() === activeTemplateType.toUpperCase();
      });

  const visibleTemplates = normalizedSearch
    ? typeFilteredTemplates.filter((template) => {
        const categoryText = (template.categories || [])
          .map((category) => category.name || "")
          .join(" ");
        const searchableText = [
          template.template_name,
          template.short_description || "",
          categoryText,
        ]
          .join(" ")
          .toLowerCase();

        return searchableText.includes(normalizedSearch);
      })
    : typeFilteredTemplates;

  const cards = visibleTemplates;

  const startTemplatePurchase = async (template: ThemeTemplate, href: string) => {
    const validSession = await readValidLandingAuth();
    const token = validSession?.token;

    if (!token) {
      setPendingPurchase({ template, href });
      openAuthModal("signin");
      return;
    }

    window.location.assign(href);
  };

  useEffect(() => {
    if (!pendingPurchase) {
      return;
    }

    const continueAfterAuth = () => {
      if (readLandingAuth()?.token) {
        const nextPurchase = pendingPurchase;
        setPendingPurchase(null);
        void startTemplatePurchase(nextPurchase.template, nextPurchase.href);
      }
    };

    window.addEventListener(LANDING_AUTH_CHANGED_EVENT, continueAfterAuth);

    return () => {
      window.removeEventListener(LANDING_AUTH_CHANGED_EVENT, continueAfterAuth);
    };
  }, [pendingPurchase]);

  if (isLoading) {
    return (
      <section className="bg-[#FCFBF7] px-6 pb-24 lg:px-8 lg:pb-32">
        <div className="mx-auto max-w-[1920px]">
          <div className="mx-auto">
            <div className="h-4 w-24 rounded-full bg-[#E7E1D8]" />

            <div className="mt-4 grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <article key={index} className="group min-w-0">
                  <div className="relative overflow-hidden rounded-[8px] border border-[#EADFD5] bg-white">
                    <div className="aspect-[4/5] w-full animate-pulse bg-[#EFEAE3]" />
                  </div>

                  <div className="mt-2 space-y-2">
                    <div className="h-5 w-3/5 rounded-full bg-[#E7E1D8]" />
                    <div className="h-4 w-2/5 rounded-full bg-[#E7E1D8]" />
                    <div className="h-3 w-4/5 rounded-full bg-[#E7E1D8]" />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  const handlePurchaseClick = (
    event: MouseEvent<HTMLAnchorElement>,
    template: ThemeTemplate,
    href: string,
  ) => {
    persistLandingStoreSelection({
      categoryId: activeCategory?.id || null,
      templateId: template.id,
      categoryName: activeCategory?.name || null,
      templateName: template.template_name,
      templateDescription: template.short_description || null,
    });

    event.preventDefault();
    void startTemplatePurchase(template, href);
  };

  return (
    <section className="bg-[#FCFBF7] px-6 pb-24 lg:px-8 lg:pb-32">
      <div className="mx-auto max-w-[1920px]">
        <div className="mx-auto">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[12px] font-semibold tracking-[-0.02em] text-[#212124]">
              {activeCategory
                ? `${getLandingCategoryLabel(activeCategory.name, language)} ${copy.templates.themesSuffix}`
                : copy.templates.allThemes}
            </p>
            <select
              value={activeTemplateType}
              onChange={(event) => onTemplateTypeChange(event.target.value)}
              className="h-10 min-w-48 rounded-full border border-[#E5E7EB] bg-white px-4 text-sm font-semibold text-[#212124] outline-none transition focus:border-[#5423E7]"
            >
              <option value="all">{copy.templates.allThemes}</option>
              {templateTypeOptions.map((type) => (
                <option key={type.code} value={type.code}>{type.label}</option>
              ))}
            </select>
          </div>

          {cards.length === 0 ? (
            <div className="mt-4 border border-[#EADFD5] bg-white px-5 py-8 text-sm text-[#6B7280]">
              {copy.templates.noThemeFound}
            </div>
          ) : null}

          <div className="mt-4 grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card, index) => {
              const fallbackImage = fallbackImages[index % fallbackImages.length];
              const imageSrc = card.image_url || fallbackImage;
              const previewHref = buildPreviewHref(card, currency.code);
              const purchaseHref = buildPurchaseHref(card);
              const templatePrice = Number(
                card.discounted_price ??
                  card.price ?? 0,
              );
              const isFree = isFreeTemplate(card.template_type);
              const typeLabel = getTemplateTypeLabel(card.template_type, templateTypeOptions);
              const isPurchaseLoading = false;

              return (
              <article key={card.id} className="group min-w-0">
                <h2 className="mb-4 text-[16px] font-medium text-[#5A5A59]">
                  {card.template_name}
                </h2>

                <div className="relative aspect-[444/464] overflow-hidden border border-[#E5E0D8] bg-white">
                  <Image
                    src={imageSrc}
                    alt={`${card.template_name} storefront theme preview`}
                    width={444}
                    height={464}
                    unoptimized
                    priority={index < 2}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                  />
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100">
                    <a
                      href={previewHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pointer-events-auto rounded-full bg-white px-6 py-2.5 text-[14px] font-semibold text-[#121217] shadow-[0_12px_28px_rgba(17,24,39,0.18)] transition hover:bg-white/95"
                    >
                      {copy.templates.previewLabel}
                    </a>
                    <a
                      href={purchaseHref}
                      onClick={(event) =>
                        handlePurchaseClick(event, card, purchaseHref)
                      }
                      aria-busy={isPurchaseLoading}
                      className={`pointer-events-auto ml-3 rounded-full bg-[#7F00FF] px-6 py-2.5 text-[14px] font-semibold text-white shadow-[0_12px_28px_rgba(127,0,255,0.24)] transition hover:bg-[#6D00DB] ${
                        isPurchaseLoading ? "pointer-events-none opacity-80" : ""
                      }`}
                    >
                      {isPurchaseLoading
                        ? copy.templates.redirecting
                        : isFree
                          ? freeActionLabel
                          : copy.templates.chooseTemplate}
                    </a>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold leading-none text-[#212124]">
                      {isFree ? copy.templates.free : typeLabel}
                      {!isFree && templatePrice > 0 ? (
                        <span className="ml-2 text-[#6E26F2]">{formatMoney(templatePrice, currency)}</span>
                      ) : null}
                    </p>
                  </div>

                  {card.short_description ? (
                    <p className="mt-3 truncate text-[12px] leading-[1.35] text-[#6B7280]">
                      {card.short_description}
                    </p>
                  ) : null}
                </div>
              </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
