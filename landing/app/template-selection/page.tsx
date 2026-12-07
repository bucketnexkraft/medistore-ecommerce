import type { Metadata } from "next";
import StoreSetupClient from "../../components/store/StoreSetupClient";
import { fetchLandingBrandSettings } from "../../shared/lib/landing-settings";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await fetchLandingBrandSettings();
  const brandLabel = String(settings?.brand_label || "e-Nex").trim() || "e-Nex";

  return {
    title: `Template Selection | ${brandLabel}`,
    description: `Choose a template for your ${brandLabel} store.`,
  };
}

export default async function TemplateSelectionPage({
  searchParams,
}: {
  searchParams: Promise<{ afterPayment?: string | string[] }>;
}) {
  const params = process.env.NEXT_EXPORT === "true" ? undefined : await searchParams;

  return (
    <StoreSetupClient
      categories={[]}
      templates={[]}
      initialCategoryId={null}
      initialTemplateId={null}
      initialAfterPayment={params?.afterPayment === "1" || params?.afterPayment?.includes("1")}
    />
  );
}
