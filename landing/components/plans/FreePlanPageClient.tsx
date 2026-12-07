"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { toStaticHref } from "../../shared/lib/static-export";
import FreePlanClient from "./FreePlanClient";

type Plan = {
  id: number;
  name?: string | null;
  description?: string | null;
  is_free?: string | null;
  trial_period?: number | null;
  inventory_item_limit?: number | null;
  monthly_pos_transaction_limit?: number | null;
  warehouse_limit?: number | null;
  user_limit?: number | null;
  features?: string[] | null;
};

export default function FreePlanPageClient({ plans }: { plans: Plan[] }) {
  const searchParams = useSearchParams();
  const planId = searchParams.get("planId") || "";
  const chosenPlan = useMemo(
    () =>
      plans.find(
        (plan) =>
          String(plan.id) === planId && String(plan.is_free || "").toLowerCase() === "free",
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
          <h2>Free plan not selected</h2>
          <p>Please return to pricing and choose a free plan first.</p>
        </section>
      </main>
    );
  }

  if (!normalizedPlan) {
    return (
      <main className="landing-shell">
        <section className="info-card">
          <h2>Free plan not found</h2>
          <p>The selected free plan is not available anymore.</p>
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
        <p className="eyebrow">Free Activation</p>
        <h1>Activate your free plan</h1>
        <p className="checkout-hero-copy">
          Sign in or register your company, then activate the free plan instantly without going through payment checkout.
        </p>
      </section>

      <FreePlanClient chosenPlan={normalizedPlan} />
    </main>
  );
}
