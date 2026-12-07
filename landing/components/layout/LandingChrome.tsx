"use client";

import { usePathname } from "next/navigation";
import Footer from "./Footer";
import Navbar from "./Navbar";
import { toStaticHref } from "../../shared/lib/static-export";
import type { LandingLanguage } from "../../shared/lib/landing-language";
import type { LandingBrandSettings } from "../../shared/lib/landing-settings";

const previewRoutes = ["/store/preview", "/template-preview"];
const footerCtaRoutes = ["/", "/features", "/themes", "/pricing", "/faq", "/domain"];

export default function LandingChrome({
  children,
  initialLanguage,
  initialBrandSettings,
}: Readonly<{
  children: React.ReactNode;
  initialLanguage: LandingLanguage;
  initialBrandSettings: LandingBrandSettings | null;
}>) {
  const pathname = usePathname() || "";
  const isPreviewRoute = previewRoutes.some((route) => pathname.startsWith(route));
  const brandSettings = initialBrandSettings;
  const normalizedPath = pathname.replace(/\/index\.html$/, "").replace(/\/$/, "") || "/";
  const hasFooterCta = footerCtaRoutes.includes(normalizedPath);

  return (
    <div data-landing-theme className="contents">
      {!isPreviewRoute ? (
        <Navbar
          initialLanguage={initialLanguage}
          initialBrandSettings={brandSettings}
          themesHref={toStaticHref("/themes")}
          featuresHref={toStaticHref("/features")}
          pricingHref={toStaticHref("/pricing")}
          faqHref={toStaticHref("/faq")}
        />
      ) : null}
      <main className={!isPreviewRoute && !hasFooterCta ? "pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0" : undefined}>
        {children}
      </main>
      {!isPreviewRoute ? <Footer initialLanguage={initialLanguage} initialBrandSettings={brandSettings} /> : null}
    </div>
  );
}
