"use client";

import { useEffect, useMemo, useState, type MouseEvent } from "react";
import PricingPlanCard from "./PricingPlanCard";
import {
  fetchPublicPlans,
  isPublicPlanActive,
  type PublicPlan,
} from "../../../shared/lib/static-export";
import { toStaticHref } from "../../../shared/lib/static-export";
import { getLandingCopy } from "../../../shared/lib/landing-copy";
import {
  LANDING_AUTH_CHANGED_EVENT,
  getAuthHeaders,
  readLandingAuth,
} from "../../../shared/lib/auth";
import { useAuthModal } from "../../../components/auth/AuthModalProvider";
import {
  getLandingLanguageFromDocument,
  type LandingLanguage,
} from "../../../shared/lib/landing-language";
import { useLandingLanguage } from "../../../shared/lib/use-landing-language";
import {
  formatLandingCurrencyAmount,
  useLandingCurrency,
  type LandingCurrency,
} from "../../../shared/lib/landing-currency";

type PricingCard = {
  billingLabel: string;
  ctaLabel: string;
  description: string;
  discountLabel?: string;
  featureIntro: string;
  features: readonly { enabled: boolean; highlighted?: boolean; label: string }[];
  href: string;
  isPrimary: boolean;
  isCurrent?: boolean;
  planId: number | string;
  name: string;
  originalPrice?: string;
  price: string;
};

type PricingPanelProps = {
  billingPeriod: "monthly" | "yearly";
  initialLanguage?: LandingLanguage;
};

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api/v1";

function formatPrice(
  value: PublicPlan["price"],
  language: LandingLanguage = getLandingLanguageFromDocument(),
  currency?: LandingCurrency,
) {
  const amount = Number(value || 0);

  if (currency) {
    return formatLandingCurrencyAmount(amount, currency);
  }

  if (language === "bn") {
    return `৳${new Intl.NumberFormat("en-US", {
      maximumFractionDigits: 2,
    }).format(Number.isFinite(amount) ? amount : 0)}`;
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
}

function formatCommission(plan: PublicPlan, language?: LandingLanguage, currency?: LandingCurrency) {
  const amount = Number(plan.commission_rate || 0);
  const formatted = Number.isFinite(amount) ? amount.toFixed(2) : "0.00";

  if (plan.commission_type === "fixed") {
    return formatPrice(formatted, language, currency);
  }

  return `${formatted}%`;
}

function formatCommissionBase(value?: string | null) {
  const normalized = String(value || "total_amount").replaceAll("_", " ");
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

function getCustomFeatureLabels(plan: PublicPlan) {
  return (plan.effective_features || plan.features || [])
    .map((feature) => String(feature || "").trim())
    .filter(Boolean)
    .slice(0, 2);
}

function normalizeFeatureValue(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function hasFeature(plan: PublicPlan, keywords: string[]) {
  const normalizedFeatures = (plan.effective_features || plan.features || [])
    .map((feature) => normalizeFeatureValue(String(feature || "")))
    .filter(Boolean);

  return keywords.some((keyword) =>
    normalizedFeatures.some((feature) => feature.includes(normalizeFeatureValue(keyword))),
  );
}

function featureItem(label: string, enabled: boolean, highlighted = false) {
  return { label, enabled, highlighted };
}

function formatLimitValue(value: number | null | undefined) {
  const amount = Number(value ?? 0);
  return Number.isFinite(amount) ? amount : 0;
}

function getPlanHref(plan: PublicPlan) {
  return toStaticHref(
    `/plans/checkout?planId=${plan.id}`,
  );
}

function getPlanDisplayWeight(plan: PublicPlan) {
  if (plan.is_free === "free") {
    return 0;
  }

  if (plan.plan_type === "commission") {
    return 2;
  }

  return 1;
}

function sortPlansForChange(plans: PublicPlan[]) {
  return [...plans].sort(
    (left, right) =>
      getPlanDisplayWeight(left) - getPlanDisplayWeight(right) ||
      Number(left.price || 0) - Number(right.price || 0),
  );
}

function getPlanFeatures(plan: PublicPlan, currency?: LandingCurrency) {
  const features: { enabled: boolean; highlighted?: boolean; label: string }[] = [];
  const customFeatures = getCustomFeatureLabels(plan);
  const isCommissionPlan = plan.plan_type === "commission";
  const commissionEnabled = isCommissionPlan;
  const domainSetupEnabled =
    isCommissionPlan || hasFeature(plan, ["domain setup", "domain", "dns"]);
  const storefrontBuilderEnabled =
    isCommissionPlan || hasFeature(plan, ["storefront builder", "store builder", "homepage builder"]);
  const chatSupportEnabled = isCommissionPlan || hasFeature(plan, ["chat support", "live chat", "support chat"]);
  const seoMarketingEnabled = isCommissionPlan || hasFeature(plan, ["seo marketing", "seo", "search marketing"]);
  const deliverySupportEnabled = isCommissionPlan || hasFeature(plan, ["delivery support", "delivery", "shipping"]);
  const smsSupportEnabled = isCommissionPlan || hasFeature(plan, ["sms support", "sms", "text notification"]);
  const aiFeaturesEnabled = isCommissionPlan || hasFeature(plan, ["ai features", "ai", "copilot", "assistant"]);
  const referralSystemEnabled = isCommissionPlan || hasFeature(plan, ["referral system", "referral", "affiliate"]);
  const inventoryCopilotEnabled =
    isCommissionPlan || hasFeature(plan, ["inventory copilot", "inventory assistant", "inventory ai"]);

  if (isCommissionPlan) {
    features.push(
      featureItem("Warehouse limit: " + formatLimitValue(plan.warehouse_limit), true, true),
      featureItem("Inventory items limit: " + formatLimitValue(plan.inventory_item_limit), true),
      featureItem("POS transactions: " + formatLimitValue(plan.monthly_pos_transaction_limit), true),
      featureItem("User limit: " + formatLimitValue(plan.user_limit), true),
      featureItem("Domain Setup", domainSetupEnabled),
      featureItem("Storefront Builder", storefrontBuilderEnabled, true),
      featureItem("Chat Support", chatSupportEnabled),
      featureItem("SEO Marketing", seoMarketingEnabled),
      featureItem("Delivery Support", deliverySupportEnabled),
      featureItem("SMS Support", smsSupportEnabled),
      featureItem("AI Features", aiFeaturesEnabled),
      featureItem("Referral System", referralSystemEnabled),
      featureItem("Inventory Copilot", inventoryCopilotEnabled),
      featureItem(`Commission Based: ${formatCommission(plan, undefined, currency)}`, commissionEnabled, true),
    );

    return features;
  }

  features.push(
    featureItem("Warehouse limit: " + formatLimitValue(plan.warehouse_limit), formatLimitValue(plan.warehouse_limit) > 0, true),
    featureItem("Inventory items limit: " + formatLimitValue(plan.inventory_item_limit), formatLimitValue(plan.inventory_item_limit) > 0),
    featureItem("POS transactions: " + formatLimitValue(plan.monthly_pos_transaction_limit), formatLimitValue(plan.monthly_pos_transaction_limit) > 0),
    featureItem("User limit: " + formatLimitValue(plan.user_limit), formatLimitValue(plan.user_limit) > 0),
    featureItem("Domain Setup", domainSetupEnabled, true),
    featureItem("Storefront Builder", storefrontBuilderEnabled),
    featureItem("Chat Support", chatSupportEnabled),
    featureItem("SEO Marketing", seoMarketingEnabled),
    featureItem("Delivery Support", deliverySupportEnabled),
    featureItem("SMS Support", smsSupportEnabled),
    featureItem("AI Features", aiFeaturesEnabled),
    featureItem("Referral System", referralSystemEnabled),
    featureItem("Inventory Copilot", inventoryCopilotEnabled),
    featureItem("Commission Based", commissionEnabled, commissionEnabled),
  );

  if (plan.is_free === "free" && Number(plan.trial_period || 0) > 0) {
    features.splice(4, 0, featureItem(`Trial access: ${Number(plan.trial_period || 0)} days`, true, true));
  }

  customFeatures.forEach((feature, index) => {
    features.push(featureItem(feature, hasFeature(plan, [feature]), index === 0 && features.length < 6));
  });

  return features.slice(0, 14);
}

function getPlanCards(
  plans: PublicPlan[],
  copy = getLandingCopy(getLandingLanguageFromDocument()),
  language: LandingLanguage = getLandingLanguageFromDocument(),
  currency?: LandingCurrency,
): PricingCard[] {
  const sortedPlans = [...plans].sort((left, right) => {
    const leftWeight = left.plan_type === "commission" ? 2 : left.is_free === "free" ? 0 : 1;
    const rightWeight = right.plan_type === "commission" ? 2 : right.is_free === "free" ? 0 : 1;

    return leftWeight - rightWeight || Number(left.price || 0) - Number(right.price || 0);
  });

  return sortedPlans.map((plan, index) => {
    const basePrice = Number(plan.price || 0);
    const discountValue = plan.discount_type === "percent"
      ? basePrice * (Number(plan.discount_amount || 0) / 100)
      : Number(plan.discount_amount || 0);
    const effectivePrice = Math.max(basePrice - discountValue, 0);
    const hasDiscount = plan.is_free !== "free" && plan.plan_type !== "commission" && discountValue > 0;

    const planFeatures = getPlanFeatures(plan, currency);

    return {
    billingLabel:
      plan.plan_type === "commission"
      ? copy.pricing.plans[0]?.perOrderLabel || "per order"
      : plan.is_free === "free"
          ? `${copy.pricing.plans[0]?.trialLabel || "Trial"} ${Number(plan.trial_period || 0)} days`
          : `/${String(plan.billing_period || "monthly").replace(/^./, (match) => match.toUpperCase())}`,
    ctaLabel:
      plan.plan_type === "commission"
        ? copy.pricing.plans[0]?.ctaLabel || "Activate"
        : plan.is_free === "free"
          ? copy.pricing.plans[0]?.ctaLabel || "Start Free"
          : copy.pricing.plans[0]?.ctaLabel || "Purchase",
      description: plan.description || copy.pricing.plans[0]?.description || "Store plan with inventory and POS support.",
      discountLabel: hasDiscount
        ? plan.discount_type === "percent"
          ? `${Number(plan.discount_amount || 0).toFixed(0)}% off`
          : `${formatPrice(discountValue, language, currency)} off`
        : undefined,
      featureIntro: plan.included_plan?.name
        ? `Everything in ${plan.included_plan.name}, and:`
        : plan.plan_type === "commission"
          ? "Everything in the base plan, and:"
        : plan.is_free === "free"
          ? "Start with the basics"
          : "Everything included in this plan",
      features: planFeatures,
      href: getPlanHref(plan),
      planId: plan.id,
      isPrimary: index === 1,
      name: plan.name || copy.pricing.plans[0]?.planName || "Plan",
      originalPrice: hasDiscount ? formatPrice(basePrice, language, currency) : undefined,
    price:
      plan.plan_type === "commission"
        ? formatCommission(plan, language, currency)
        : plan.is_free === "free"
          ? copy.pricing.plans[0]?.freeLabel || "Free"
          : formatPrice(effectivePrice, language, currency),
    };
  });
}

function PricingPanelSkeleton() {
  return (
    <section className="bg-[#FCFBF7] px-5 pb-24 sm:px-8 lg:px-10 lg:pb-32">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="h-[450px] animate-pulse rounded-2xl bg-white ring-1 ring-[#E5E7EB]" />
          <div className="h-[450px] animate-pulse rounded-2xl bg-white ring-1 ring-[#E5E7EB]" />
          <div className="h-[450px] animate-pulse rounded-2xl bg-white ring-1 ring-[#E5E7EB]" />
          <div className="h-[450px] animate-pulse rounded-2xl bg-white ring-1 ring-[#E5E7EB]" />
        </div>
      </div>
    </section>
  );
}

export default function PricingPanel({ billingPeriod, initialLanguage }: PricingPanelProps) {
  const { openAuthModal } = useAuthModal();
  const { currency } = useLandingCurrency();
  const language = useLandingLanguage(initialLanguage);
  const [pendingPlanHref, setPendingPlanHref] = useState<string | null>(null);
  const copy = getLandingCopy(language);
  const [plans, setPlans] = useState<PublicPlan[]>([]);
  const [authSession, setAuthSession] = useState<ReturnType<typeof readLandingAuth>>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const refreshAuthSession = () => setAuthSession(readLandingAuth());
    refreshAuthSession();
    window.addEventListener(LANDING_AUTH_CHANGED_EVENT, refreshAuthSession);
    return () => window.removeEventListener(LANDING_AUTH_CHANGED_EVENT, refreshAuthSession);
  }, []);

  useEffect(() => {
    const token = authSession?.token;

    if (!token) {
      return;
    }

    let active = true;

    const loadCompanyPlan = async () => {
      try {
        const response = await fetch(`${apiBaseUrl}/plans/available`, {
          headers: getAuthHeaders(token),
          cache: "no-store",
        });
        const payload = await response.json().catch(() => null);

        if (!active || !response.ok || !payload?.status) {
          return;
        }

        setAuthSession((current) =>
          current
            ? {
                ...current,
                has_active_plan: Boolean(payload.has_active_plan),
                selected_plan_id: payload.selected_plan_id ?? null,
                selected_plan: payload.selected_plan ?? null,
              }
            : current,
        );
      } catch {
        return;
      }
    };

    void loadCompanyPlan();

    return () => {
      active = false;
    };
  }, [authSession?.token]);

  useEffect(() => {
    let active = true;

    const loadPlans = async () => {
      setLoading(true);
      const nextPlans = await fetchPublicPlans();

      if (!active) {
        return;
      }

      setPlans(nextPlans);
      setLoading(false);
    };

    void loadPlans();

    return () => {
      active = false;
    };
  }, []);

  const selectedPlan =
    authSession?.selected_plan && typeof authSession.selected_plan === "object"
      ? (authSession.selected_plan as { id?: number | string | null })
      : null;
  const currentPlanId = String(authSession?.selected_plan_id || selectedPlan?.id || "");
  const rankedPlans = useMemo(() => sortPlansForChange(plans), [plans]);
  const currentPlanIndex = rankedPlans.findIndex(
    (plan) => String(plan.id) === currentPlanId,
  );

  const visiblePlans = useMemo(() => {
    return plans.filter((plan) => {
      if (!isPublicPlanActive(plan)) {
        return false;
      }

      if (plan.plan_type === "commission" || plan.is_free === "free") {
        return true;
      }

      if (String(plan.id) === currentPlanId) {
        return true;
      }

      return String(plan.billing_period || "monthly").toLowerCase() === billingPeriod;
    });
  }, [billingPeriod, currentPlanId, plans]);

  const cards = useMemo(
    () =>
      getPlanCards(visiblePlans, copy, language, currency).map((card) => {
        const plan = visiblePlans.find((item) => String(item.id) === String(card.planId));
        const targetPlanIndex = rankedPlans.findIndex(
          (item) => String(item.id) === String(card.planId),
        );
        const isCurrent = String(card.planId) === currentPlanId;
        const isDowngrade =
          !isCurrent && currentPlanIndex >= 0 && targetPlanIndex >= 0 && targetPlanIndex < currentPlanIndex;

        return {
          ...card,
          ctaLabel: isDowngrade
            ? "Downgrade"
            : currentPlanIndex >= 0 && !isCurrent
              ? plan?.plan_type === "commission"
                ? "Activate"
                : "Upgrade"
              : card.ctaLabel,
          isCurrent,
        };
      }),
    [copy, currentPlanId, currentPlanIndex, currency, language, rankedPlans, visiblePlans],
  );

  useEffect(() => {
    if (!pendingPlanHref) return;

    const continueAfterAuth = () => {
      const session = readLandingAuth();

      if (!session?.token) {
        return;
      }

      const nextHref = pendingPlanHref;
      setPendingPlanHref(null);
      window.location.assign(nextHref);
    };

    window.addEventListener(LANDING_AUTH_CHANGED_EVENT, continueAfterAuth);
    return () => window.removeEventListener(LANDING_AUTH_CHANGED_EVENT, continueAfterAuth);
  }, [pendingPlanHref]);

  const handlePlanClick = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    const session = readLandingAuth();
    const planId = new URL(href, window.location.origin).searchParams.get("planId");

    if (session?.token && planId) {
      event.preventDefault();
      window.location.assign(href);
      return;
    }

    event.preventDefault();
    setPendingPlanHref(href);
    openAuthModal("signin");
  };

  if (loading) {
    return <PricingPanelSkeleton />;
  }

  return (
    <section className="bg-[#FCFBF7] px-5 pb-24 sm:px-8 lg:px-10 lg:pb-32">
      <div className="mx-auto max-w-[1440px]">
            {cards.length === 0 ? (
            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-8">
              <div className="rounded-[18px] border border-dashed border-[#D8C6FF] bg-white/70 p-8 text-center">
                  <p className="text-[17px] font-semibold text-[#212124]">{copy.pricing.noActivePlans}</p>
                  <p className="mt-2 text-[12px] leading-5 text-[#6B7280]">
                    {copy.pricing.noActivePlansDescription}
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                  {cards.map((plan, index) => (
                    <div
                      key={plan.name}
                      className="min-w-0"
                    >
                      <PricingPlanCard
                        name={plan.name}
                        language={language}
                        price={plan.price}
                        billingLabel={plan.billingLabel}
                        description={plan.description}
                        discountLabel={plan.discountLabel}
                        featureIntro={plan.featureIntro}
                        features={plan.features}
                        href={plan.href}
                        ctaLabel={plan.ctaLabel}
                        isPrimary={plan.isPrimary}
                        isCurrent={plan.isCurrent}
                        originalPrice={plan.originalPrice}
                        onCtaClick={(event) => handlePlanClick(event, plan.href)}
                      />
                    </div>
                  ))}
              </div>
            )}
      </div>
    </section>
  );
}
