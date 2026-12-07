import type { Metadata } from "next";
import { Suspense } from "react";
import TemplateCheckoutClient from "../../components/templates/TemplateCheckoutClient";

export const metadata: Metadata = {
  title: "Template Checkout | e-Nex",
  description: "Review your selected ecommerce template and continue to payment.",
};

export default function TemplateCheckoutPage() {
  return (
    <Suspense fallback={<div className="px-6 pt-32 text-sm">Loading checkout...</div>}>
      <TemplateCheckoutClient />
    </Suspense>
  );
}
