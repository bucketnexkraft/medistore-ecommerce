import { Suspense } from "react";
import FreePlanPageClient from "../../../components/plans/FreePlanPageClient";
import { fetchPublicPlans } from "../../../shared/lib/static-export";

export default async function FreePlanPage() {
  const plans = await fetchPublicPlans();
  return (
    <Suspense fallback={null}>
      <FreePlanPageClient plans={plans} />
    </Suspense>
  );
}
