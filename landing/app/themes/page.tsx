import type { Metadata } from "next";
import ThemesPageClient from "./ThemesPageClient";
import { fetchLandingBrandSettings } from "../../shared/lib/landing-settings";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await fetchLandingBrandSettings();
  const brandLabel = String(settings?.brand_label || "e-Nex").trim() || "e-Nex";

  return {
    title: `Themes | ${brandLabel}`,
    description: "Browse storefront themes for the landing experience.",
  };
}

export default function ThemesPage() {
  return <ThemesPageClient />;
}
