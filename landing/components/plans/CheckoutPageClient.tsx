"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { readLandingAuth } from "../../shared/lib/auth";
import CheckoutClient from "./CheckoutClient";

type Plan = {
  id: number;
  name?: string | null;
  description?: string | null;
  is_free?: string | null;
  plan_type?: string | null;
  price?: string | number | null;
  billing_period?: string | null;
  inventory_item_limit?: number | null;
  monthly_pos_transaction_limit?: number | null;
  warehouse_limit?: number | null;
  user_limit?: number | null;
  features?: string[] | null;
};

type Gateway = {
  id: string;
  name: string;
  gateway_type?: string | null;
  charge?: string | number | null;
  charge_type?: string | null;
  currency?: {
    code?: string | null;
  } | null;
  parameters?: Array<{
    name?: string;
    label?: string;
    type?: string;
    is_required?: boolean;
  }> | null;
};

type Template = {
  id: number;
  template_name?: string | null;
  template_type?: string | null;
  discounted_price?: string | number | null;
  price?: string | number | null;
  discount_amount?: string | number | null;
  discount_type?: string | null;
  image_url?: string | null;
  demo_preview_url?: string | null;
};

export function CheckoutPageSkeleton() {
  return (
    <main className="landing-shell">
      <div className="checkout-layout">
        <div className="checkout-main animate-pulse">
          <div className="checkout-card min-h-[620px] bg-white p-7">
            <div className="h-4 w-28 rounded bg-[#E9E3F0]" />
            <div className="mt-5 h-10 w-48 rounded bg-[#E9E3F0]" />
            <div className="mt-4 h-5 w-72 rounded bg-[#E9E3F0]" />
            <div className="mt-12 grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 10 }).map((_, index) => (
                <div key={index} className="h-14 rounded-full bg-[#F4F0F8]" />
              ))}
            </div>
          </div>
          <div className="checkout-card min-h-[260px] bg-white p-7">
            <div className="h-4 w-28 rounded bg-[#E9E3F0]" />
            <div className="mt-5 h-8 w-64 rounded bg-[#E9E3F0]" />
            <div className="mt-8 h-14 rounded bg-[#F4F0F8]" />
          </div>
        </div>
      </div>
    </main>
  );
}

export default function CheckoutPageClient({
  plans,
  gateways,
  templates,
}: {
  plans: Plan[];
  gateways: Gateway[];
  templates: Template[];
}) {
  const searchParams = useSearchParams();
  const planId = searchParams.get("planId") || "";
  const chosenPlan = useMemo(
    () => plans.find((plan) => String(plan.id) === planId) || null,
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
  const [hasStoredAuth, setHasStoredAuth] = useState(false);
  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setHasStoredAuth(Boolean(readLandingAuth()?.token));
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  const skipCheckoutUi =
    hasStoredAuth &&
    gateways.length === 1 &&
    templates.length === 0 &&
    gateways[0]?.gateway_type !== "manual";

  if (!planId) {
    return (
      <main className="landing-shell">
        <section className="info-card">
          <h2>Plan not selected</h2>
          <p>Please return to pricing and choose a plan first.</p>
        </section>
      </main>
    );
  }

  if (!normalizedPlan) {
    return (
      <main className="landing-shell">
        <section className="info-card">
          <h2>Plan not found</h2>
          <p>The selected plan is not available anymore.</p>
        </section>
      </main>
    );
  }

  if (skipCheckoutUi) {
    return <CheckoutClient chosenPlan={normalizedPlan} gateways={gateways} templates={templates} />;
  }

  return (
    <main className="landing-shell">
      <CheckoutClient chosenPlan={normalizedPlan} gateways={gateways} templates={templates} />
    </main>
  );
}
