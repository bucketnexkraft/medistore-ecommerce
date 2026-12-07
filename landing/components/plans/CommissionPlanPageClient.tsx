"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { toStaticHref } from "../../shared/lib/static-export";
import CommissionPlanClient from "./CommissionPlanClient";

type Plan = {
  id: number;
  name?: string | null;
  description?: string | null;
  plan_type?: string | null;
  commission_rate?: string | number | null;
  commission_type?: string | null;
  commission_base?: string | null;
  features?: string[] | null;
};

export default function CommissionPlanPageClient({ plans }: { plans: Plan[] }) {
  const searchParams = useSearchParams();
  const planId = searchParams.get("planId") || "";
  const chosenPlan = useMemo(
    () =>
      plans.find(
        (plan) =>
          String(plan.id) === planId &&
          String(plan.plan_type || "").toLowerCase() === "commission",
      ) || null,
    [planId, plans],
  );
  const normalizedPlan = useMemo(() => {
    if (!chosenPlan) {
      return null;
    }

    return {
      ...chosenPlan,
      name: String(chosenPlan.name || `Plan #${chosenPlan.id}`),
    };
  }, [chosenPlan]);
  const storeUrl = toStaticHref("/themes");

  if (!planId) {
    return (
      <main className="landing-shell">
        <section className="info-card">
          <h2>Commission plan not selected</h2>
          <p>Please return to pricing and choose a commission plan first.</p>
        </section>
      </main>
    );
  }

  if (!normalizedPlan) {
    return (
      <main className="landing-shell">
        <section className="info-card">
          <h2>Commission plan not found</h2>
          <p>The selected commission plan is not available anymore.</p>
        </section>
      </main>
    );
  }

  return (
    <main className="landing-shell">
      <section className="checkout-hero">
        <Link href={toStaticHref("/#pricing")} className="back-link">
          Back to Pricing
        </Link>
        <p className="eyebrow">Commission Activation</p>
        <h1>Activate your commission plan</h1>
        <p className="checkout-hero-copy">
          Sign in or register your company, then activate this plan instantly. No checkout is required.
        </p>
      </section>

      <CommissionPlanClient chosenPlan={normalizedPlan} />
    </main>
  );
}
