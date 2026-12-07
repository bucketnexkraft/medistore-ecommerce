import type { Metadata } from "next";
import { getLandingLanguageFromServer } from "../../shared/lib/landing-language-server";
import FaqAccordion from "./components/FaqAccordion";
import FaqHero from "./components/FaqHero";
import Cta from "../../components/landing/Cta";

export const metadata: Metadata = {
  title: "FAQ | Easycom",
  description: "Answers about Easycom storefronts, subscription plans, orders, inventory, and support.",
};

export default async function FaqPage() {
  const initialLanguage = await getLandingLanguageFromServer();
  return (
    <section aria-labelledby="faq-title">
      <div className="bg-[#FCFBF7] px-6 pb-16 pt-32 sm:px-8 sm:pb-20 lg:px-12 lg:pt-36">
        <div className="mx-auto max-w-[1280px]">
          <FaqHero initialLanguage={initialLanguage} />
          <FaqAccordion initialLanguage={initialLanguage} />
        </div>
      </div>
      <Cta initialLanguage={initialLanguage} />
    </section>
  );
}
