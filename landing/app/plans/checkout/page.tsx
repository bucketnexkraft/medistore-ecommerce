import type { Metadata } from "next";
import { Suspense } from "react";
import CheckoutPageClient, { CheckoutPageSkeleton } from "../../../components/plans/CheckoutPageClient";
import { exportAwareFetchOptions } from "../../../shared/lib/static-export";
import { fetchLandingBrandSettings } from "../../../shared/lib/landing-settings";

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api/v1";

async function loadData() {
  const [plansResponse, gatewaysResponse] = await Promise.all([
    fetch(`${apiBaseUrl}/public/plans`, exportAwareFetchOptions),
    fetch(`${apiBaseUrl}/public/plans/gateways`, exportAwareFetchOptions),
  ]);

  const plansPayload = await plansResponse.json().catch(() => null);
  const gatewaysPayload = await gatewaysResponse.json().catch(() => null);

  return {
    plans: Array.isArray(plansPayload?.data) ? plansPayload.data : [],
    gateways: Array.isArray(gatewaysPayload?.data) ? gatewaysPayload.data : [],
    templates: [],
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await fetchLandingBrandSettings();
  const brandLabel = String(settings?.brand_label || "e-Nex").trim() || "e-Nex";

  return {
    title: `Checkout | ${brandLabel}`,
    description: `Complete your plan purchase with ${brandLabel}.`,
  };
}

export default async function PlanCheckoutPage() {
  const data = await loadData();

  return (
    <Suspense fallback={<CheckoutPageSkeleton />}>
      <CheckoutPageClient {...data} />
    </Suspense>
  );
}
