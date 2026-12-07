"use client";

import { useEffect, useMemo, useState, type MouseEvent } from "react";

import { getLandingCopy } from "../../shared/lib/landing-copy";
import {
  getLandingLanguageFromDocument,
  LANDING_LANGUAGE_EVENT,
  type LandingLanguage,
} from "../../shared/lib/landing-language";
import {
  formatLandingCurrencyAmount,
  useLandingCurrency,
  type LandingCurrency,
} from "../../shared/lib/landing-currency";
import { toStaticHref } from "../../shared/lib/static-export";
import {
  LANDING_AUTH_CHANGED_EVENT,
  getAuthHeaders,
  readLandingAuth,
} from "../../shared/lib/auth";
import { useAuthModal } from "../auth/AuthModalProvider";

type Plan = {
  id: number;
  name: string;
  description?: string | null;
  is_free?: string | null;
  plan_type?: string | null;
  price?: string | number | null;
  billing_period?: string | null;
  trial_period?: number | null;
  commission_rate?: string | number | null;
  commission_type?: string | null;
  commission_base?: string | null;
  inventory_item_limit?: number | null;
  monthly_pos_transaction_limit?: number | null;
  warehouse_limit?: number | null;
  user_limit?: number | null;
};

type PricingPlansSectionProps = {
  initialPlans: Plan[];
};

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api/v1";

function formatPrice(
  value: Plan["price"],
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
  }).format(amount);
}

function formatCommission(plan: Plan, currency?: LandingCurrency) {
  const amount = Number(plan.commission_rate || 0);
  const formatted = Number.isFinite(amount) ? amount.toFixed(2) : "0.00";

  if (plan.commission_type === "fixed") {
    return formatPrice(formatted, undefined, currency);
  }

  return `${formatted}%`;
}

function getPlanHref(plan: Plan) {
  return toStaticHref(
    plan.is_free === "free"
      ? `/plans/free?planId=${plan.id}`
      : `/plans/checkout?planId=${plan.id}`,
  );
}

function getPlanTone(plan: Plan) {
  if (plan.plan_type === "commission") {
    return {
      badge: "bg-[#EDE3FF] text-[#5B21B6]",
      card: "border-[#E3D8FF] bg-[linear-gradient(180deg,rgba(255,255,255,0.96)_0%,rgba(248,243,255,0.92)_100%)]",
      accent: "text-[#6D28D9]",
      cta: "bg-[#111827] text-white hover:bg-[#000000]",
    };
  }

  if (plan.is_free === "free") {
    return {
      badge: "bg-[#E7F8EE] text-[#0F7A3A]",
      card: "border-[#CFEFD9] bg-[linear-gradient(180deg,rgba(255,255,255,0.97)_0%,rgba(247,255,250,0.92)_100%)]",
      accent: "text-[#0F7A3A]",
      cta: "bg-white text-[#121217] hover:bg-[#F8FAFC]",
    };
  }

  return {
    badge: "bg-[#FFEFE6] text-[#B45309]",
    card: "border-[#F4D7B8] bg-[linear-gradient(180deg,rgba(255,255,255,0.97)_0%,rgba(255,250,244,0.92)_100%)]",
    accent: "text-[#C2410C]",
    cta: "bg-[#7F00FF] text-white hover:bg-[#6D00DB]",
  };
}

function getPlanSummary(plan: Plan) {
  if (plan.plan_type === "commission") {
    return [
      "All features unlocked",
      "Direct activation",
      "Commission billed after orders",
    ];
  }

  return [
    `${plan.inventory_item_limit || 0} items`,
    `${plan.monthly_pos_transaction_limit || 0} POS txns`,
    `${plan.warehouse_limit || 0} warehouses`,
    `${plan.user_limit || 0} users`,
  ];
}

function getPlanPriceLabel(plan: Plan, currency?: LandingCurrency) {
  if (plan.plan_type === "commission") {
    return formatCommission(plan, currency);
  }

  if (plan.is_free === "free") {
    return "Free";
  }

  return formatPrice(plan.price, undefined, currency);
}

function getPlanPeriodLabel(plan: Plan) {
  if (plan.plan_type === "commission") {
    return `per order on ${String(plan.commission_base || "total_amount").replaceAll("_", " ")}`;
  }

  if (plan.is_free === "free") {
    return `Trial ${Number(plan.trial_period || 0)} days`;
  }

  return `/${plan.billing_period || "monthly"}`;
}

function getPlanDisplayWeight(plan: Plan) {
  if (plan.is_free === "free") return 0;
  if (plan.plan_type === "commission") return 2;
  return 1;
}

function sortPlansForChange(plans: Plan[]) {
  return [...plans].sort(
    (left, right) =>
      getPlanDisplayWeight(left) - getPlanDisplayWeight(right) ||
      Number(left.price || 0) - Number(right.price || 0),
  );
}

export default function PricingPlansSection({
  initialPlans,
}: PricingPlansSectionProps) {
  const [plans, setPlans] = useState(initialPlans);
  const { currency } = useLandingCurrency();
  const [isRefreshing, setIsRefreshing] = useState(initialPlans.length === 0);
  const [language, setLanguage] = useState<LandingLanguage>("en");
  const [authSession, setAuthSession] = useState<ReturnType<typeof readLandingAuth>>(null);
  const [pendingPlanHref, setPendingPlanHref] = useState<string | null>(null);
  const [pendingPlanId, setPendingPlanId] = useState<number | null>(null);
  const { openAuthModal } = useAuthModal();
  const copy = getLandingCopy(language);
  const currentPlanId = String(authSession?.selected_plan_id || "");
  const rankedPlans = useMemo(() => sortPlansForChange(plans), [plans]);
  const currentPlanIndex = rankedPlans.findIndex(
    (plan) => String(plan.id) === currentPlanId,
  );

  useEffect(() => {
    const syncLanguage = () => setLanguage(getLandingLanguageFromDocument());
    syncLanguage();
    window.addEventListener(LANDING_LANGUAGE_EVENT, syncLanguage);

    return () => window.removeEventListener(LANDING_LANGUAGE_EVENT, syncLanguage);
  }, []);

  useEffect(() => {
    const refreshAuthSession = () => setAuthSession(readLandingAuth());
    refreshAuthSession();
    window.addEventListener(LANDING_AUTH_CHANGED_EVENT, refreshAuthSession);

    return () => window.removeEventListener(LANDING_AUTH_CHANGED_EVENT, refreshAuthSession);
  }, []);

  useEffect(() => {
    if (!authSession?.token) return;

    let active = true;

    const loadCompanyPlan = async () => {
      try {
        const response = await fetch(`${apiBaseUrl}/plans/available`, {
          headers: getAuthHeaders(authSession.token),
          cache: "no-store",
        });
        const payload = await response.json().catch(() => null);

        if (active && response.ok && payload?.status) {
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
        }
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
    if (!pendingPlanHref) return;

    const continueAfterAuth = () => {
      if (!readLandingAuth()?.token) return;

      const nextHref = pendingPlanHref;
      setPendingPlanHref(null);
      setPendingPlanId(null);
      window.location.assign(nextHref);
    };

    window.addEventListener(LANDING_AUTH_CHANGED_EVENT, continueAfterAuth);
    return () => window.removeEventListener(LANDING_AUTH_CHANGED_EVENT, continueAfterAuth);
  }, [pendingPlanHref, pendingPlanId]);

  const handlePlanClick = (event: MouseEvent<HTMLAnchorElement>, plan: Plan) => {
    const href = getPlanHref(plan);
    const session = readLandingAuth();

    if (String(plan.id) === currentPlanId) {
      event.preventDefault();
      return;
    }

    if (session?.token) {
      event.preventDefault();
      window.location.assign(href);
      return;
    }

    event.preventDefault();
    setPendingPlanHref(href);
    setPendingPlanId(plan.id);
    openAuthModal("signin");
  };

  useEffect(() => {
    let active = true;

    const refreshPlans = async () => {
      try {
        setIsRefreshing(true);

        const response = await fetch(`${apiBaseUrl}/public/plans`, {
          cache: "no-store",
        });

        if (!response.ok) {
          return;
        }

        const result = await response.json();
        const nextPlans = Array.isArray(result?.data) ? result.data : [];

        if (active) {
          setPlans(nextPlans);
        }
      } catch {
        return;
      } finally {
        if (active) {
          setIsRefreshing(false);
        }
      }
    };

    void refreshPlans();

    return () => {
      active = false;
    };
  }, []);

  const livePlans = plans.filter((plan) => plan.is_free !== "free").length;
  const freePlans = plans.filter((plan) => plan.is_free === "free").length;
  const topPaidPlan = plans
    .filter((plan) => plan.is_free !== "free")
    .sort((left, right) => Number(right.price || 0) - Number(left.price || 0))[0];

  return (
    <section
      id="pricing"
      className="relative isolate overflow-hidden bg-[#FCFBF7] px-6 py-16 sm:py-20 lg:px-8 lg:py-24"
    >
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(127,0,255,0.10),transparent_30%),radial-gradient(circle_at_top_right,rgba(33,33,36,0.06),transparent_28%),linear-gradient(180deg,#FCFBF7_0%,#FFF8F1_100%)]" />
      <div className="absolute left-[-80px] top-24 -z-10 h-56 w-56 rounded-full bg-[#7F00FF]/10 blur-3xl" />
      <div className="absolute right-[-90px] bottom-[-40px] -z-10 h-64 w-64 rounded-full bg-[#F59E0B]/10 blur-3xl" />

      <div className="mx-auto max-w-[1320px]">
        <div className="mb-10 grid gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
          <div className="space-y-5">
            <p className="inline-flex rounded-full border border-[#E9DED2] bg-white px-4 py-1.5 text-[12px] font-semibold uppercase tracking-[0.24em] text-[#7F00FF] shadow-[0_12px_40px_rgba(17,24,39,0.04)]">
              {copy.nav.pricing}
            </p>

            <div className="max-w-3xl">
              <h2 className="text-[34px] font-medium leading-[1.08] tracking-[-0.04em] text-[#212124] sm:text-[48px] lg:text-[60px]">
                {copy.pricing.title}
              </h2>
              <p className="mt-4 max-w-2xl text-[16px] leading-[1.7] text-[#5A5A59] sm:text-[18px]">
                {copy.pricing.subtitle}
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            <div className="rounded-[24px] border border-[#EADFD5] bg-white/85 p-4 shadow-[0_18px_50px_rgba(33,33,36,0.05)] backdrop-blur-sm">
              <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-[#6B7280]">
                Live plans
              </p>
              <p className="mt-2 text-[30px] font-semibold leading-none text-[#121217]">
                {isRefreshing ? "..." : String(livePlans)}
              </p>
            </div>

            <div className="rounded-[24px] border border-[#EADFD5] bg-white/85 p-4 shadow-[0_18px_50px_rgba(33,33,36,0.05)] backdrop-blur-sm">
              <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-[#6B7280]">
                Free plans
              </p>
              <p className="mt-2 text-[30px] font-semibold leading-none text-[#121217]">
                {isRefreshing ? "..." : String(freePlans)}
              </p>
            </div>

            <div className="rounded-[24px] border border-[#EADFD5] bg-white/85 p-4 shadow-[0_18px_50px_rgba(33,33,36,0.05)] backdrop-blur-sm">
              <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-[#6B7280]">
                Top paid plan
              </p>
              <p className="mt-2 text-[20px] font-semibold leading-tight text-[#121217]">
                {topPaidPlan ? topPaidPlan.name : "-"}
              </p>
            </div>
          </div>
        </div>

        {plans.length === 0 ? (
          <article className="rounded-[32px] border border-[#EADFD5] bg-white px-6 py-12 text-center shadow-[0_18px_50px_rgba(33,33,36,0.05)] sm:px-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F4ECFF] text-[28px]">
              *
            </div>
            <h3 className="mt-5 text-[28px] font-semibold leading-tight text-[#212124]">
              {copy.pricing.noActivePlans}
            </h3>
            <p className="mx-auto mt-3 max-w-2xl text-[16px] leading-[1.7] text-[#5A5A59]">
              {isRefreshing
                ? "Checking live plan data from the API..."
                : copy.pricing.noActivePlansDescription}
            </p>
          </article>
        ) : (
          <div className="grid gap-6 xl:grid-cols-3">
            {plans.map((plan, index) => {
              const tone = getPlanTone(plan);
              const isFeatured = index === 1 || plan.plan_type === "commission";
              const targetPlanIndex = rankedPlans.findIndex(
                (item) => String(item.id) === String(plan.id),
              );
              const isCurrent = String(plan.id) === currentPlanId;
              const isDowngrade =
                !isCurrent &&
                currentPlanIndex >= 0 &&
                targetPlanIndex >= 0 &&
                targetPlanIndex < currentPlanIndex;
              const actionLabel = isCurrent
                ? "Current plan"
                : isDowngrade
                  ? "Downgrade"
                  : currentPlanIndex >= 0
                    ? plan.plan_type === "commission"
                      ? "Activate"
                      : "Upgrade"
                    : plan.plan_type === "commission"
                      ? copy.pricing.plans[0]?.ctaLabel || "Activate"
                      : plan.is_free === "free"
                        ? copy.pricing.plans[0]?.ctaLabel || "Start Free"
                        : copy.pricing.plans[0]?.ctaLabel || "Purchase";
              const priceLabel = getPlanPriceLabel(plan, currency);
              const periodLabel = getPlanPeriodLabel(plan);
              const summary = getPlanSummary(plan);

              return (
                <article
                  key={plan.id}
                  className={[
                    "group relative overflow-hidden rounded-[32px] border p-6 shadow-[0_18px_50px_rgba(33,33,36,0.05)] transition duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_28px_80px_rgba(33,33,36,0.10)] sm:p-7",
                    tone.card,
                    isFeatured || isCurrent ? "ring-1 ring-[#7F00FF]/15 xl:scale-[1.01]" : "",
                  ].join(" ")}
                >
                  <div className="absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,transparent,rgba(127,0,255,0.55),transparent)] opacity-60" />

                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="inline-flex rounded-full px-3 py-1 text-[12px] font-semibold uppercase tracking-[0.18em] shadow-sm">
                        <span className={`rounded-full px-2 py-0.5 ${tone.badge}`}>
                          {plan.plan_type === "commission"
                            ? "Commission"
                            : plan.is_free === "free"
                              ? "Free"
                              : "Paid"}
                        </span>
                      </p>
                      <h3 className="mt-4 text-[24px] font-semibold leading-tight tracking-[-0.03em] text-[#212124]">
                        {plan.name}
                      </h3>
                    </div>

                    {isFeatured ? (
                      <span className="rounded-full bg-[#7F00FF] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-white shadow-[0_12px_30px_rgba(127,0,255,0.22)]">
                        Popular
                      </span>
                    ) : null}
                    {isCurrent ? (
                      <span className="rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-white">
                        Active
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-6 flex items-end justify-between gap-4 border-b border-black/5 pb-5">
                    <div>
                      <p className={`text-[13px] font-medium uppercase tracking-[0.18em] ${tone.accent}`}>
                        {plan.plan_type === "commission"
                          ? "Commission"
                          : plan.is_free === "free"
                            ? "Free"
                            : "Starting at"}
                      </p>
                      <p className="mt-2 text-[44px] font-semibold leading-none tracking-[-0.05em] text-[#121217]">
                        {priceLabel}
                      </p>
                    </div>

                    <p className="text-right text-[14px] font-medium text-[#5A5A59]">
                      {periodLabel}
                    </p>
                  </div>

                  <p className="mt-5 min-h-[4.5rem] text-[15px] leading-[1.7] text-[#5A5A59]">
                    {plan.description ||
                      copy.pricing.plans[0]?.description ||
                      "Store plan with inventory and POS support."}
                  </p>

                  <div className="mt-6 flex flex-wrap gap-2">
                    {summary.map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-black/8 bg-white/80 px-3 py-1.5 text-[12px] font-medium text-[#3F3F46] shadow-[0_8px_20px_rgba(17,24,39,0.04)]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>

                  <a
                    href={getPlanHref(plan)}
                    onClick={(event) => handlePlanClick(event, plan)}
                    className={[
                      "mt-8 inline-flex w-full items-center justify-center rounded-full px-5 py-3 text-[15px] font-semibold transition duration-200 ease-out",
                      tone.cta,
                    ].join(" ")}
                  >
                    {actionLabel}
                  </a>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
