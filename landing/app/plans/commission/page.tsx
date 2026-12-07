import { Suspense } from "react";
import CommissionPlanPageClient from "../../../components/plans/CommissionPlanPageClient";
import { exportAwareFetchOptions } from "../../../shared/lib/static-export";

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api/v1";

async function loadPlans() {
  const response = await fetch(`${apiBaseUrl}/public/plans`, exportAwareFetchOptions);
  const payload = await response.json().catch(() => null);
  return Array.isArray(payload?.data) ? payload.data : [];
}

export default async function CommissionPlanPage() {
  const plans = await loadPlans();
  return (
    <Suspense fallback={null}>
      <CommissionPlanPageClient plans={plans} />
    </Suspense>
  );
}
