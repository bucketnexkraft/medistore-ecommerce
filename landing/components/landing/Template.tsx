"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent, type TransitionEvent } from "react";

import { useAuthModal } from "../auth/AuthModalProvider";
import { ArrowRightIcon } from "../auth/AuthIcons";
import Button from "../common/Button";
import {
  LANDING_AUTH_CHANGED_EVENT,
  getAuthHeaders,
  persistLandingStoreSelection,
  readLandingAuth,
  readValidLandingAuth,
} from "../../shared/lib/auth";
import { withPaymentScopeHeaders } from "../../shared/lib/api-client";
import { toStaticHref } from "../../shared/lib/static-export";
import type { LandingLanguage } from "../../shared/lib/landing-language";
import { useLandingLanguage } from "../../shared/lib/use-landing-language";
import { useLandingCurrency, type LandingCurrency } from "../../shared/lib/landing-currency";
import { appendPreviewCurrency } from "../../shared/lib/preview-currency";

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
  image_url?: string | null;
  demo_preview_url?: string | null;
  plan?: {
    id?: number | null;
    name?: string | null;
    description?: string | null;
    billing_period?: string | null;
    plan_type?: string | null;
    included_plan_id?: number | null;
    included_plan_name?: string | null;
    trial_period?: number | null;
    inventory_item_limit?: number | null;
    monthly_pos_transaction_limit?: number | null;
    warehouse_limit?: number | null;
    user_limit?: number | null;
    commission_rate?: string | number | null;
    commission_type?: string | null;
    features?: string[] | null;
  } | null;
};

type PublicOptionsPayload = {
  templates?: ThemeTemplate[];
};

const templateTypeLabels: Record<string, string> = {
  FREE: "Free",
  PRMT: "Premium",
  PTSU: "Premium Single Use",
  free: "Free",
  paid: "Premium",
};

type PendingPurchase = {
  template: ThemeTemplate;
  href: string;
};

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api/v1";

const copyMap: Record<
  LandingLanguage,
  {
    description: string;
    exploreNow: string;
    noTemplates: string;
    noTemplatesDescription: string;
    priceLabel: string;
    previewLabel: string;
    previewComingSoon: string;
    purchaseLabel: string;
    chooseTemplateLabel: string;
    useFreeTemplateLabel: string;
    seeAll: string;
    titleLead: string;
    titleAccent: string;
  }
> = {
  en: {
    titleLead: "Ecommerce Templates For",
    titleAccent: "Every Brand.",
    description:
      "Choose professionally designed online store templates built to help ecommerce businesses launch faster and sell more.",
    noTemplates: "No templates found",
    noTemplatesDescription: "Publish ecommerce templates from backoffice and they will appear here automatically.",
    priceLabel: "Total price",
    previewLabel: "Preview",
    previewComingSoon: "Preview coming soon",
    purchaseLabel: "Purchase",
    chooseTemplateLabel: "Choose This Template",
    useFreeTemplateLabel: "Use Free Template",
    exploreNow: "Explore Now",
    seeAll: "See all templates",
  },
  bn: {
    titleLead: "প্রতিটি ব্র্যান্ডের জন্য",
    titleAccent: "ই-কমার্স টেমপ্লেট",
    description:
      "প্রফেশনালি ডিজাইন করা অনলাইন স্টোর টেমপ্লেট বেছে নিন, যা ই-কমার্স ব্যবসাকে দ্রুত চালু করতে এবং বেশি বিক্রি করতে সাহায্য করে।",
    noTemplates: "কোনো টেমপ্লেট পাওয়া যায়নি",
    noTemplatesDescription: "ব্যাকঅফিস থেকে ই-কমার্স টেমপ্লেট প্রকাশ করুন, সেগুলো স্বয়ংক্রিয়ভাবে এখানে দেখাবে।",
    priceLabel: "মোট মূল্য",
    previewLabel: "প্রিভিউ",
    previewComingSoon: "প্রিভিউ শীঘ্রই আসছে",
    purchaseLabel: "ক্রয়",
    chooseTemplateLabel: "এই টেমপ্লেটটি বেছে নিন",
    useFreeTemplateLabel: "ফ্রি টেমপ্লেট ব্যবহার করুন",
    exploreNow: "আরও দেখুন",
    seeAll: "সব টেমপ্লেট দেখুন",
  },
};

const planDetailsCopy = {
  en: {
    includedPlan: "Included plan",
    price: "Price",
    everythingIn: (name: string) => `Everything in ${name}, and:`,
    close: "Close plan details",
    free: "Free",
    planFeaturesNotSpecified: "Plan features are not specified.",
    featureLabels: {
      warehouseLimit: "Warehouse limit",
      inventoryItemsLimit: "Inventory items limit",
      posTransactions: "POS transactions",
      userLimit: "User limit",
      domainSetup: "Domain Setup",
      storefrontBuilder: "Storefront Builder",
      chatSupport: "Chat Support",
      seoMarketing: "SEO Marketing",
      deliverySupport: "Delivery Support",
      smsSupport: "SMS Support",
      aiFeatures: "AI Features",
      referralSystem: "Referral System",
      inventoryCopilot: "Inventory Copilot",
      commissionBased: "Commission Based",
      trialAccess: "Trial access",
    },
  },
  bn: {
    includedPlan: "অন্তর্ভুক্ত প্ল্যান",
    price: "মূল্য",
    everythingIn: (name: string) => `${name}-এ থাকা সবকিছু এবং:`,
    close: "প্ল্যানের বিস্তারিত বন্ধ করুন",
    free: "ফ্রি",
    planFeaturesNotSpecified: "প্ল্যানের ফিচার নির্দিষ্ট করা হয়নি।",
    featureLabels: {
      warehouseLimit: "গুদাম সীমা",
      inventoryItemsLimit: "ইনভেন্টরি আইটেমের সীমা",
      posTransactions: "POS লেনদেন",
      userLimit: "ব্যবহারকারী সীমা",
      domainSetup: "ডোমেইন সেটআপ",
      storefrontBuilder: "স্টোরফ্রন্ট বিল্ডার",
      chatSupport: "চ্যাট সাপোর্ট",
      seoMarketing: "SEO মার্কেটিং",
      deliverySupport: "ডেলিভারি সাপোর্ট",
      smsSupport: "SMS সাপোর্ট",
      aiFeatures: "AI ফিচার",
      referralSystem: "রেফারেল সিস্টেম",
      inventoryCopilot: "ইনভেন্টরি কোপাইলট",
      commissionBased: "কমিশন ভিত্তিক",
      trialAccess: "ট্রায়াল সুবিধা",
    },
  },
} as const;

function formatPrice(value?: string | number | null, currency?: LandingCurrency) {
  if (value == null || value === "") {
    return null;
  }

  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return null;
  }

  if (currency) {
    const amount = numericValue * Math.max(Number(currency.exchange_rate || 1), 0);
    const formatted = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(amount);
    return currency.symbol ? `${currency.symbol}${formatted}` : `${formatted} ${currency.code}`;
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(numericValue);
}

function getNumericPrice(...values: Array<string | number | null | undefined>) {
  for (const value of values) {
    if (value == null || value === "") {
      continue;
    }

    const amount = Number(value);
    if (Number.isFinite(amount)) {
      return amount;
    }
  }

  return 0;
}

function getTemplateTypeLabel(value?: string | null) {
  const normalized = String(value || "").trim();
  return templateTypeLabels[normalized] || templateTypeLabels[normalized.toUpperCase()] || normalized || "Premium";
}

function isFreeTemplate(value?: string | null) {
  return ["FREE", "free"].includes(String(value || "").trim());
}

function formatBillingPeriod(value: string, language: LandingLanguage) {
  if (language !== "bn") {
    return value;
  }

  const labels: Record<string, string> = {
    daily: "দৈনিক",
    monthly: "মাসিক",
    quarterly: "ত্রৈমাসিক",
    yearly: "বার্ষিক",
    annually: "বার্ষিক",
  };

  return labels[value.toLowerCase()] || value;
}

function getPlanFeatureCards(
  plan: NonNullable<ThemeTemplate["plan"]>,
  language: LandingLanguage,
) {
  const rawFeatures = (plan.features || []).map((feature) => String(feature).toLowerCase());
  const has = (keywords: string[]) => keywords.some((keyword) => rawFeatures.some((feature) => feature.includes(keyword)));
  const commission = plan.plan_type === "commission";
  const commissionValue = Number(plan.commission_rate || 0);
  const labels = planDetailsCopy[language].featureLabels;

  const features = [
    { label: `${labels.warehouseLimit}: ${plan.warehouse_limit || 0}`, enabled: commission || Number(plan.warehouse_limit || 0) > 0 },
    { label: `${labels.inventoryItemsLimit}: ${plan.inventory_item_limit || 0}`, enabled: commission || Number(plan.inventory_item_limit || 0) > 0 },
    { label: `${labels.posTransactions}: ${plan.monthly_pos_transaction_limit || 0}`, enabled: commission || Number(plan.monthly_pos_transaction_limit || 0) > 0 },
    { label: `${labels.userLimit}: ${plan.user_limit || 0}`, enabled: commission || Number(plan.user_limit || 0) > 0 },
    { label: labels.domainSetup, enabled: commission || has(["domain setup", "domain", "dns"]) },
    { label: labels.storefrontBuilder, enabled: commission || has(["storefront builder", "store builder", "homepage builder"]) },
    { label: labels.chatSupport, enabled: commission || has(["chat support", "live chat", "support chat"]) },
    { label: labels.seoMarketing, enabled: commission || has(["seo marketing", "seo", "search marketing"]) },
    { label: labels.deliverySupport, enabled: commission || has(["delivery support", "delivery", "shipping"]) },
    { label: labels.smsSupport, enabled: commission || has(["sms support", "sms", "text notification"]) },
    { label: labels.aiFeatures, enabled: commission || has(["ai features", "ai", "copilot", "assistant"]) },
    { label: labels.referralSystem, enabled: commission || has(["referral system", "referral", "affiliate"]) },
    { label: labels.inventoryCopilot, enabled: commission || has(["inventory copilot", "inventory assistant", "inventory ai"]) },
    { label: commission ? `${labels.commissionBased}: ${commissionValue.toFixed(2)}${plan.commission_type === "percent" ? "%" : ""}` : labels.commissionBased, enabled: commission },
    ...rawFeatures
      .filter((feature) => !feature.startsWith("ftr_") && !["domain", "ai", "copilot"].some((keyword) => feature.includes(keyword)))
      .slice(0, 2)
      .map((feature) => ({ label: feature, enabled: true })),
  ];

  if (Number(plan.trial_period || 0) > 0) {
    features.splice(4, 0, { label: `${labels.trialAccess}: ${plan.trial_period} days`, enabled: true });
  }

  return features;
}

function extractError(payload: any, fallback: string) {
  if (Array.isArray(payload?.errors) && payload.errors.length > 0) {
    return payload.errors.join(" ");
  }

  if (typeof payload?.message === "string") {
    return payload.message;
  }

  return fallback;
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
  params.set("templateName", template.template_name);

  if (template.short_description) {
    params.set("templateDescription", template.short_description);
  }

  return toStaticHref(`/template-checkout?${params.toString()}`);
}

export default function Template() {
  const { openAuthModal } = useAuthModal();
  const { currency } = useLandingCurrency();
  const language = useLandingLanguage();
  const sliderViewportRef = useRef<HTMLDivElement | null>(null);
  const [payload, setPayload] = useState<PublicOptionsPayload | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [failedImageIds, setFailedImageIds] = useState<Set<number>>(() => new Set());
  const [loadedImageIds, setLoadedImageIds] = useState<Set<number>>(() => new Set());
  const [activeSlide, setActiveSlide] = useState(0);
  const [pendingPurchase, setPendingPurchase] = useState<PendingPurchase | null>(null);
  const [purchaseLoadingTemplateId, setPurchaseLoadingTemplateId] = useState<number | null>(null);
  const [purchaseError, setPurchaseError] = useState("");
  const [planDetailsTemplate, setPlanDetailsTemplate] = useState<ThemeTemplate | null>(null);
  const [sliderOffset, setSliderOffset] = useState(0);
  const [isSliderTransitioning, setIsSliderTransitioning] = useState(true);
  const copy = copyMap[language];
  const planCopy = planDetailsCopy[language];

  useEffect(() => {
    let active = true;

    const loadTemplates = async () => {
      try {
        const response = await fetch(
          `${apiBaseUrl}/storefront/ecommerce-setup/public-options`,
          { cache: "no-store" },
        );

        if (!response.ok) {
          return;
        }

        const result = await response.json();
        const data = (result?.data || null) as PublicOptionsPayload | null;

        if (!active || !data) {
          return;
        }

        setPayload({
          ...data,
          templates: Array.isArray(data.templates) ? data.templates : [],
        });
      } catch {
        if (active) {
          setPayload(null);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadTemplates();

    return () => {
      active = false;
    };
  }, []);

  const templates = Array.isArray(payload?.templates)
    ? payload.templates.filter(Boolean)
    : [];
  const cards = templates;
  // Keep a finite track for one or two templates. Duplicating a two-item
  // track makes both templates appear twice on wide screens before the user
  // ever interacts with the carousel.
  const isInfiniteSlider = cards.length > 2;
  const loopedCards = isInfiniteSlider ? [...cards, ...cards, ...cards] : cards;
  const cardWidth = 380;

  const markImageAsFailed = (templateId: number) => {
    setFailedImageIds((current) => {
      if (current.has(templateId)) {
        return current;
      }

      const next = new Set(current);
      next.add(templateId);
      return next;
    });
  };

  const markImageAsLoaded = (templateId: number) => {
    setLoadedImageIds((current) => {
      if (current.has(templateId)) {
        return current;
      }

      const next = new Set(current);
      next.add(templateId);
      return next;
    });
  };

  useEffect(() => {
    if (cards.length <= 1) {
      return;
    }

    const viewport = sliderViewportRef.current;
    const targetIndex = isInfiniteSlider ? cards.length + activeSlide : activeSlide;
    const target = viewport?.querySelectorAll("article")[targetIndex];
    const track = target?.parentElement;

    if (!target || !track) {
      return;
    }

    const updateSliderOffset = () => setSliderOffset(target.offsetLeft);
    updateSliderOffset();

    const resizeObserver = new ResizeObserver(updateSliderOffset);
    resizeObserver.observe(track);

    return () => resizeObserver.disconnect();
  }, [activeSlide, cards.length, isInfiniteSlider]);

  const handlePrevious = () => {
    if (cards.length <= 1) {
      return;
    }

    setActiveSlide((currentValue) => {
      if (isInfiniteSlider) {
        return currentValue === 0 ? -1 : currentValue - 1;
      }

      return Math.max(0, currentValue - 1);
    });
  };

  const handleNext = () => {
    if (cards.length <= 1) {
      return;
    }

    setActiveSlide((currentValue) => {
      if (isInfiniteSlider) {
        return currentValue === cards.length - 1 ? cards.length : currentValue + 1;
      }

      return Math.min(cards.length - 1, currentValue + 1);
    });
  };

  const handleSliderTransitionEnd = (event: TransitionEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || event.propertyName !== "transform") {
      return;
    }

    if (!isInfiniteSlider || (activeSlide !== -1 && activeSlide !== cards.length)) {
      return;
    }

    setIsSliderTransitioning(false);
    setActiveSlide(activeSlide === -1 ? cards.length - 1 : 0);
    requestAnimationFrame(() => setIsSliderTransitioning(true));
  };

  const startTemplatePurchase = async (template: ThemeTemplate, href: string) => {
    const validSession = await readValidLandingAuth();
    const token = validSession?.token;

    if (!token) {
      setPendingPurchase({ template, href });
      openAuthModal("signin");
      return;
    }

    if (isFreeTemplate(template.template_type)) {
      window.location.assign(
        toStaticHref(validSession.has_active_plan ? "/template-selection?afterPayment=1" : "/pricing"),
      );
      return;
    }

    setPurchaseLoadingTemplateId(template.id);
    setPurchaseError("");

    try {
      const checkoutResponse = await fetch(`${apiBaseUrl}/templates/checkout/${template.id}`, {
        headers: getAuthHeaders(token),
        cache: "no-store",
      });
      const checkoutPayload = await checkoutResponse.json().catch(() => null);

      if (!checkoutResponse.ok || !checkoutPayload?.status) {
        throw new Error(extractError(checkoutPayload, "Failed to prepare template payment."));
      }

      const checkoutData = checkoutPayload.data;
      const shouldRedirectDirectly =
        Boolean(checkoutData?.gateway_flow?.auto_redirect) ||
        Number(checkoutData?.amounts?.subtotal || 0) <= 0;

      if (!shouldRedirectDirectly) {
        window.location.assign(href);
        return;
      }

      const formData = new FormData();
      formData.append("template_id", String(template.id));
      formData.append("payment_fields", JSON.stringify({}));

      const purchaseResponse = await fetch(`${apiBaseUrl}/templates/purchase`, {
        method: "POST",
        headers: withPaymentScopeHeaders(getAuthHeaders(token), "plan_purchase"),
        body: formData,
      });
      const purchasePayload = await purchaseResponse.json().catch(() => null);

      if (!purchaseResponse.ok || !purchasePayload?.status) {
        throw new Error(extractError(purchasePayload, "Failed to start template payment."));
      }

      const payment = purchasePayload?.data?.payment || null;

      if (purchasePayload?.data?.access_granted || payment?.type === "completed") {
        window.location.assign("/domain?plan_payment=success");
        return;
      }

      if (payment?.type === "redirect" && payment.redirect_url) {
        window.location.assign(String(payment.redirect_url));
        return;
      }

      if (payment?.type === "pending") {
        window.location.assign("/plans/payment-success");
        return;
      }

      if (purchasePayload?.data?.needs_gateway_selection) {
        window.location.assign(href);
        return;
      }

      throw new Error(payment?.message || purchasePayload?.message || "Payment could not continue.");
    } catch (caughtError) {
      setPurchaseError(
        caughtError instanceof Error
          ? caughtError.message
          : "Failed to start template payment.",
      );
      setPurchaseLoadingTemplateId(null);
    }
  };

  useEffect(() => {
    if (!pendingPurchase) {
      return;
    }

    const continueAfterAuth = () => {
      if (!readLandingAuth()?.token) {
        return;
      }

      const purchase = pendingPurchase;
      setPendingPurchase(null);
      void startTemplatePurchase(purchase.template, purchase.href);
    };

    window.addEventListener(LANDING_AUTH_CHANGED_EVENT, continueAfterAuth);

    return () => {
      window.removeEventListener(LANDING_AUTH_CHANGED_EVENT, continueAfterAuth);
    };
  }, [pendingPurchase]);

  const handlePurchaseClick = (
    event: MouseEvent<HTMLAnchorElement>,
    template: ThemeTemplate,
    href: string,
  ) => {
    event.preventDefault();

    persistLandingStoreSelection({
      categoryId: null,
      templateId: template.id,
      categoryName: null,
      templateName: template.template_name,
      templateDescription: template.short_description || null,
    });

    void startTemplatePurchase(template, href);
  };

  if (isLoading) {
    return (
      <section className="bg-[#FCFBF7] px-6 py-16 sm:py-20 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-[1920px] animate-pulse">
          <div className="mb-10">
            <div className="mx-auto h-12 w-full max-w-[900px] rounded-full bg-[#E7E1D8]" />
            <div className="mx-auto mt-4 h-7 w-3/4 max-w-[760px] rounded-full bg-[#E7E1D8]" />
          </div>

          <div className="relative mt-12">
            <div className="absolute left-0 top-1/2 h-[52px] w-[52px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E7E1D8]" />
            <div className="absolute right-0 top-1/2 h-[52px] w-[52px] translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E7E1D8]" />

            <div className="overflow-hidden">
              <div className="flex gap-7">
                {[1, 2, 3].map((item) => (
                  <article
                    key={item}
                    className="min-w-0 shrink-0"
                    style={{ width: cardWidth }}
                  >
                    <div className="mb-4 h-5 w-32 rounded-full bg-[#E7E1D8]" />
                    <div className="aspect-[380/520] rounded-[14px] border border-[#E5E0D8] bg-[#EFEAE3]" />
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (templates.length === 0) {
    return (
      <section className="bg-[#FCFBF7] px-6 py-16 sm:py-20 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-[1320px]">
          <div className="rounded-[24px] border border-[#E5E0D8] bg-white px-6 py-10 text-center shadow-[0_18px_50px_rgba(33,33,36,0.04)]">
            <h2 className="text-[32px] font-medium leading-tight text-[#212124] sm:text-[44px]">
              {copy.noTemplates}
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-[17px] leading-[1.6] text-[#5A5A59]">
              {copy.noTemplatesDescription}
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-[#FCFBF7] px-6 py-16 sm:py-20 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-[1920px]">
        <div className="mb-10 text-center">
          <h2 className="w-full text-[clamp(1.75rem,3vw,3rem)] font-medium leading-[1.4] tracking-normal text-[#212124] lg:whitespace-nowrap">
            {copy.titleLead}{" "}
            <span className="text-[var(--landing-primary)]">{copy.titleAccent}</span>
          </h2>
          <p className="mx-auto mt-4 max-w-[760px] text-base leading-7 text-[#667085] sm:text-lg sm:leading-8">
            {copy.description}
          </p>
        </div>

        <div className="relative mt-12">
          <button
            type="button"
            aria-label="Show previous templates"
            onClick={handlePrevious}
            disabled={cards.length <= 1 || (!isInfiniteSlider && activeSlide === 0)}
            className="absolute left-0 top-1/2 z-10 flex h-[52px] w-[52px] -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#D1D5DB] bg-[#D1D5DB] px-[14px] py-[10px] text-[#000000] transition-[background-color,border-color,color,box-shadow,transform] duration-300 ease-out hover:-translate-y-1/2 hover:border-[#5423E7] hover:bg-[#5423E7] hover:text-white hover:shadow-[0_25px_50px_-12px_rgba(84,35,231,0.35)] disabled:cursor-not-allowed disabled:opacity-70 text-white"
          >
            <ArrowRightIcon className="h-5 w-5 rotate-180" />
          </button>

          <button
            type="button"
            aria-label="Show next templates"
            onClick={handleNext}
            disabled={cards.length <= 1 || (!isInfiniteSlider && activeSlide === cards.length - 1)}
            className="absolute right-0 top-1/2 z-10 flex h-[52px] w-[52px] translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#D1D5DB] bg-[#D1D5DB] px-[14px] py-[10px] text-[#000000] transition-[background-color,border-color,color,box-shadow,transform] duration-300 ease-out hover:-translate-y-1/2 hover:border-[#5423E7] hover:bg-[#5423E7] hover:text-white hover:shadow-[0_25px_50px_-12px_rgba(84,35,231,0.35)] disabled:cursor-not-allowed disabled:opacity-70 text-white"
          >
            <ArrowRightIcon className="h-5 w-5" />
          </button>

          <div ref={sliderViewportRef} className="overflow-hidden">
            <div
              className={`flex gap-7 ${isSliderTransitioning ? "transition-transform duration-300 ease-out" : ""}`}
              style={{ transform: `translateX(-${sliderOffset}px)` }}
              onTransitionEnd={handleSliderTransitionEnd}
            >
              {loopedCards.map((template, index) => {
                const templatePriceValue = getNumericPrice(
                  template.discounted_price,
                  template.price,
                );
                const isFree = isFreeTemplate(template.template_type);
                const typeLabel = getTemplateTypeLabel(template.template_type);
                const templatePrice = templatePriceValue > 0 ? formatPrice(templatePriceValue, currency) : null;
                const previewHref = buildPreviewHref(template, currency.code);
                const purchaseHref = buildPurchaseHref(template);
                const isPurchaseLoading = purchaseLoadingTemplateId === template.id;
                const hasUsableImage = Boolean(template.image_url && !failedImageIds.has(template.id));
                const isImageLoaded = loadedImageIds.has(template.id);
                const isPriorityImage = index < 2 || (index >= cards.length && index < cards.length + 4);

                return (
                  <article
                    key={`${template.id}-${template.template_name}-${index}`}
                    className="group min-w-0 shrink-0"
                    style={{ width: cardWidth }}
                  >
                    <h2 className="mb-4 text-[16px] font-medium text-[#5A5A59]">
                      {template.template_name}
                    </h2>

                    <div className="group relative overflow-hidden border border-[#E5E0D8] bg-white">
                      {hasUsableImage ? (
                        <div className="relative aspect-[444/464] w-full overflow-hidden bg-[#F1ECE5]">
                          {!isImageLoaded ? (
                            <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#F1ECE5] via-[#FAF8F4] to-[#E8E1D8]">
                              <div className="absolute inset-x-8 top-8 h-5 rounded-full bg-white/60" />
                              <div className="absolute inset-x-8 bottom-8 h-4 rounded-full bg-white/60" />
                            </div>
                          ) : null}
                          <Image
                            src={template.image_url || ""}
                            alt={`${template.template_name} storefront preview`}
                            fill
                            unoptimized
                            sizes="(max-width: 768px) 85vw, 380px"
                            className={`object-cover transition-opacity duration-200 ${isImageLoaded ? "opacity-100" : "opacity-0"}`}
                            priority={isPriorityImage}
                            onLoad={() => markImageAsLoaded(template.id)}
                            onError={() => markImageAsFailed(template.id)}
                          />
                        </div>
                      ) : (
                        <div className="flex aspect-[444/464] w-full items-center justify-center bg-[#F1ECE5] text-center text-[14px] text-[#7A736A]">
                          {copy.previewComingSoon}
                        </div>
                      )}

                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                        <div className="pointer-events-auto flex items-center gap-3">
                          <Button
                            href={previewHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            variant="unstyled"
                            className="rounded-full bg-white px-6 py-2.5 text-[14px] font-semibold text-[#121217] shadow-[0_12px_28px_rgba(17,24,39,0.18)] hover:bg-white/95"
                          >
                            {copy.previewLabel}
                          </Button>
                          <Button
                            href={purchaseHref}
                            onClick={(event) => handlePurchaseClick(event, template, purchaseHref)}
                            aria-busy={isPurchaseLoading}
                            variant="unstyled"
                            className={`rounded-full bg-[#7F00FF] px-6 py-2.5 text-[14px] font-semibold text-white shadow-[0_12px_28px_rgba(127,0,255,0.24)] hover:bg-[#6D00DB] ${isPurchaseLoading ? "pointer-events-none opacity-80" : ""}`}
                          >
                            {isPurchaseLoading
                              ? "Redirecting..."
                              : isFree
                                ? copy.useFreeTemplateLabel
                                : copy.chooseTemplateLabel}
                          </Button>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4">
                      <div className="min-w-0">
                        <p className="text-[15px] font-semibold leading-none text-[#121217]">
                          {isFree ? "Free" : typeLabel}
                          {!isFree && templatePrice ? (
                            <span className="ml-2 text-[#6E26F2]">{templatePrice}</span>
                          ) : null}
                        </p>
                      </div>
                    </div>
                    {purchaseError ? (
                      <p className="mt-2 text-[12px] text-red-600">{purchaseError}</p>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </div>
        </div>
        <div className="mt-10 flex justify-center">
            <Button
              href={toStaticHref("/themes")}
              variant="unstyled"
              iconRight={<ArrowRightIcon className="h-4 w-4" />}
              className="rounded-full bg-[#5423E7] px-5 py-2.5 text-[14px] font-semibold text-white shadow-[0_10px_24px_rgba(84,35,231,0.18)] transition hover:bg-[#4318C4] hover:shadow-[0_12px_28px_rgba(84,35,231,0.26)]"
            >
              {copy.seeAll}
            </Button>
        </div>
        {planDetailsTemplate?.plan ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4">
            <div className="max-h-[calc(100vh-2rem)] w-full max-w-lg overflow-y-auto rounded-[24px] bg-white p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E26F2]">{planCopy.includedPlan}</p>
                  <h2 className="mt-2 text-2xl font-semibold text-[#121217]">{planDetailsTemplate.plan.name}</h2>
                </div>
                <button type="button" aria-label={planCopy.close} onClick={() => setPlanDetailsTemplate(null)} className="text-2xl leading-none text-[#6B7280]">×</button>
              </div>
              {planDetailsTemplate.plan.description ? <p className="mt-3 text-sm leading-6 text-[#5A5A59]">{planDetailsTemplate.plan.description}</p> : null}
              <div data-plan-details className="mt-5 rounded-[20px] border border-[#E8DDFB] bg-[#FAF7FF] p-4 text-sm text-[#30343B]">
                <style>{`[data-plan-details] ul:not(.plan-feature-cards) { display: none !important; }`}</style>
                <p><strong>{planCopy.price}:</strong> {formatPrice(planDetailsTemplate.plan_price, currency) || planCopy.free}{planDetailsTemplate.plan.billing_period ? ` / ${formatBillingPeriod(planDetailsTemplate.plan.billing_period, language)}` : ""}</p>
                {planDetailsTemplate.plan.included_plan_name ? (
                  <p className="mt-4 text-sm font-bold text-[#30343B]">{planCopy.everythingIn(planDetailsTemplate.plan.included_plan_name)}</p>
                ) : null}
                <ul className="plan-feature-cards mt-4 grid gap-2 sm:grid-cols-2">
                  {getPlanFeatureCards(planDetailsTemplate.plan, language).map((feature) => (
                    <li key={feature.label} className={`flex items-start gap-2 rounded-[12px] border px-3 py-2.5 text-sm shadow-[0_3px_10px_rgba(91,33,243,0.04)] ${feature.enabled ? "border-[#E8DDFB] bg-white text-[#30343B]" : "border-[#F0D9D9] bg-[#FFF8F8] text-[#A7ADB8]"}`}>
                      <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${feature.enabled ? "bg-[#F0E8FF] text-[#6E26F2]" : "bg-[#FDE8E8] text-[#D92D20]"}`}>{feature.enabled ? "✓" : "×"}</span>
                      <span className="break-words">{feature.label}</span>
                    </li>
                  ))}
                </ul>
                {Array.isArray(planDetailsTemplate.plan.features) && planDetailsTemplate.plan.features.length ? (
                  <ul className="mt-3 space-y-2">{planDetailsTemplate.plan.features.map((feature) => <li key={feature}>✓ {feature}</li>)}</ul>
                ) : <p className="mt-3 text-[#6B7280]">{planCopy.planFeaturesNotSpecified}</p>}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
