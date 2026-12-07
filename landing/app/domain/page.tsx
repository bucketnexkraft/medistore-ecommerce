import type { Metadata } from "next";
import DomainHero from "./components/DomainHero";
import DomainSetupPanel from "./components/DomainSetupPanel";
import DomainSupportCard from "./components/DomainSupportCard";
import DomainAccessGuard from "./components/DomainAccessGuard";
import Cta from "../../components/landing/Cta";

export const metadata: Metadata = {
  title: "Set up your store domain",
  description: "Choose a storefront address or connect a custom domain to your online store.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DomainPage() {
  return (
    <DomainAccessGuard>
      <section>
        <div className="bg-[#FCFBF7] px-6 pb-24 pt-32 lg:px-8 lg:pb-32 lg:pt-40">
          <div className="mx-auto max-w-[1920px]">
            <DomainHero />
            <DomainSetupPanel />
            <DomainSupportCard />
          </div>
        </div>
        <Cta />
      </section>
    </DomainAccessGuard>
  );
}
