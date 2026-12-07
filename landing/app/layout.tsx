import type { Metadata } from "next";
import { getLandingLanguageFromServer } from "../shared/lib/landing-language-server";
import AuthModalProvider from "../components/auth/AuthModalProvider";
import LandingChrome from "../components/layout/LandingChrome";
import { LandingCurrencyProvider } from "../shared/lib/landing-currency";
import { fetchLandingBrandSettings } from "../shared/lib/landing-settings";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await fetchLandingBrandSettings();
  const brandLabel = String(settings?.brand_label || "e-Nex").trim() || "e-Nex";

  return {
    title: brandLabel,
    description: "Landing frontend for plans, onboarding, and storefront preview.",
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialLanguage = await getLandingLanguageFromServer();
  const initialBrandSettings = await fetchLandingBrandSettings();

  return (
    <html lang={initialLanguage} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <AuthModalProvider>
          <LandingCurrencyProvider>
            <LandingChrome initialLanguage={initialLanguage} initialBrandSettings={initialBrandSettings}>
              {children}
            </LandingChrome>
          </LandingCurrencyProvider>
        </AuthModalProvider>
      </body>
    </html>
  );
}
