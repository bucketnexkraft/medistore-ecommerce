import type { Metadata } from "next";
import FeaturesGrid from "./components/FeaturesGrid";
import FeaturesHero from "./components/FeaturesHero";
import Support from "../../components/landing/Support";
import { getLandingLanguageFromServer } from "../../shared/lib/landing-language-server";

export const metadata: Metadata = {
  title: "Features | Easycom",
  description: "Powerful ecommerce features for the landing experience.",
};

export default async function FeaturesPage() {
  const initialLanguage = await getLandingLanguageFromServer();
  return (
    <>
      <FeaturesHero />
      <FeaturesGrid />
      <Support initialLanguage={initialLanguage} />
    </>
  );
}
