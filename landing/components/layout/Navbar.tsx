"use client";

import Image from "next/image";
import easycomLogo from "../../public/brand/easycom-logo-white.png";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRightIcon } from "../auth/AuthIcons";
import AuthTriggerButton from "../auth/AuthTriggerButton";
import Button from "../common/Button";
import {
  LANDING_AUTH_CHANGED_EVENT,
  HAS_CONFIGURED_LANDING_ADMIN_URL,
  buildAdminLoginUrl,
  clearLandingAuth,
  clearLandingStoreSelection,
  readLandingAuth,
  readValidLandingAuth,
  requestAdminTransferCode,
  type LandingAuthSession,
} from "../../shared/lib/auth";
import { toStaticHref } from "../../shared/lib/static-export";
import { getLandingCopy } from "../../shared/lib/landing-copy";
import { FiChevronDown, FiGrid, FiHelpCircle, FiHome, FiLayers, FiMenu, FiTag, FiX } from "react-icons/fi";
import {
  getLandingLanguageFromDocument,
  setLandingLanguageOnDocument,
  type LandingLanguage,
  LANDING_LANGUAGE_EVENT,
  LANDING_LANGUAGE_OPTIONS,
} from "../../shared/lib/landing-language";
import type { LandingBrandSettings } from "../../shared/lib/landing-settings";

type NavbarProps = {
  initialLanguage: LandingLanguage;
  initialBrandSettings: LandingBrandSettings | null;
  themesHref?: string;
  featuresHref?: string;
  pricingHref?: string;
  faqHref?: string;
};

export default function Navbar({
  initialLanguage,
  initialBrandSettings,
  themesHref = toStaticHref("/themes"),
  featuresHref = "#features",
  pricingHref = toStaticHref("/#pricing"),
  faqHref = "#faq",
}: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const [hasPassedHero, setHasPassedHero] = useState(false);
  const isHomePage = pathname === "/" || pathname === "/index.html";
  const [session, setSession] = useState<LandingAuthSession | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const brandLabel = String(initialBrandSettings?.brand_label || "Easycom").trim();
  const brandLogo = initialBrandSettings?.white_logo_url || initialBrandSettings?.dark_logo_url || easycomLogo;
  const [isAdminHandoffLoading, setIsAdminHandoffLoading] = useState(false);
  const [resumeMenuOpen, setResumeMenuOpen] = useState(false);
  const [language, setLanguage] = useState<LandingLanguage>(initialLanguage);

  useEffect(() => {
    if (!isHomePage) return;

    const hero = document.getElementById("landing-hero-title")?.closest("section");
    const header = headerRef.current;
    if (!hero || !header) {
      setHasPassedHero(true);
      return;
    }

    const updateHeaderBackground = () => {
      setHasPassedHero(hero.getBoundingClientRect().bottom <= header.offsetHeight);
    };

    updateHeaderBackground();
    window.addEventListener("scroll", updateHeaderBackground, { passive: true });
    window.addEventListener("resize", updateHeaderBackground);
    const resizeObserver = new ResizeObserver(updateHeaderBackground);
    resizeObserver.observe(hero);
    resizeObserver.observe(header);

    return () => {
      window.removeEventListener("scroll", updateHeaderBackground);
      window.removeEventListener("resize", updateHeaderBackground);
      resizeObserver.disconnect();
    };
  }, [isHomePage, pathname]);

  useEffect(() => {
    let active = true;

    const syncSession = async (showStoredSession = false) => {
      // After sign-in, show the newly created session immediately while the
      // API validation runs in the background. Initial page loads still wait
      // for validation, so stale localStorage data cannot flash as Account.
      if (showStoredSession) {
        const storedSession = readLandingAuth();
        setSession(storedSession?.user?.id ? storedSession : null);
      } else {
        setSession(null);
      }

      const nextSession = await readValidLandingAuth();

      if (active) {
        setSession(nextSession);
      }
    };

    void syncSession();
    const handleAuthChanged = (event: Event) => {
      const changedSession = event instanceof CustomEvent ? event.detail : null;

      // Use the session from the sign-in response immediately. Reading it
      // again from localStorage is kept as a fallback for logout/other tabs.
      if (changedSession?.token && changedSession.user?.id) {
        setSession(changedSession);
      }

      void syncSession(Boolean(changedSession?.token));
    };
    window.addEventListener(LANDING_AUTH_CHANGED_EVENT, handleAuthChanged);

    return () => {
      active = false;
      window.removeEventListener(LANDING_AUTH_CHANGED_EVENT, handleAuthChanged);
    };
  }, []);

  useEffect(() => {
    const syncLanguage = () => {
      const nextLanguage = document.cookie.includes("landing-language=bn") ? "bn" : "en";
      setLanguage(nextLanguage);
    };

    syncLanguage();
    window.addEventListener(LANDING_LANGUAGE_EVENT, syncLanguage);

    return () => {
      window.removeEventListener(LANDING_LANGUAGE_EVENT, syncLanguage);
    };
  }, []);

  const copy = useMemo(() => getLandingCopy(language || getLandingLanguageFromDocument()), [language]);

  const handleLanguageChange = (nextLanguage: LandingLanguage) => {
    if (nextLanguage === language) {
      return;
    }

    setLandingLanguageOnDocument(nextLanguage);
    setLanguage(nextLanguage);
    router.refresh();
  };

  const handleLogout = () => {
    clearLandingAuth();
    clearLandingStoreSelection();
    setSession(null);
    setMobileMenuOpen(false);
    window.location.assign(toStaticHref("/"));
  };

  const handleOpenAdmin = async () => {
    if (!session?.token || isAdminHandoffLoading) return;

    const adminTab = window.open("about:blank", "_blank");
    setIsAdminHandoffLoading(true);
    try {
      const transfer = await requestAdminTransferCode(session.token);
      const fallbackAdminLoginUrl = buildAdminLoginUrl(String(transfer.transfer_code || ""));
      const adminLoginUrl = HAS_CONFIGURED_LANDING_ADMIN_URL
        ? fallbackAdminLoginUrl
        : transfer.admin_login_url || fallbackAdminLoginUrl;
      if (adminTab) {
        adminTab.location.href = adminLoginUrl;
        setIsAdminHandoffLoading(false);
      } else {
        setIsAdminHandoffLoading(false);
        window.location.assign(adminLoginUrl);
      }
    } catch (error) {
      adminTab?.close();
      setIsAdminHandoffLoading(false);
      window.alert(error instanceof Error ? error.message : "Could not open the admin area.");
    }
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  const navigation = [
    { label: copy.nav.themes, href: themesHref },
    { label: copy.nav.features, href: featuresHref },
    { label: copy.nav.pricing, href: pricingHref || "#pricing" },
    { label: copy.nav.faq, href: faqHref },
  ];

  const isDomainSetupPage = pathname?.replace(/\/$/, "") === "/domain";
  // A stored token alone is not enough to show account controls. Requiring a
  // user id prevents stale or incomplete localStorage entries from briefly
  // rendering the authenticated navbar for signed-out visitors.
  const isAuthenticated = Boolean(session?.token && session?.user?.id);
  const hasConfiguredDomain = Boolean(String(session?.user?.domain || "").trim()) || session?.next_step === "complete";
  const resumeSetupHref = isDomainSetupPage || hasConfiguredDomain
    ? null
    : session?.selected_e_template_id && session.next_step !== "complete"
      ? toStaticHref("/domain")
    : session?.next_step === "template"
    ? toStaticHref("/template-selection?afterPayment=1")
    : session?.next_step_url && session.next_step !== "complete"
      ? toStaticHref(session.next_step_url)
      : null;
  const resumeStepLabel = session?.selected_e_template_id && session.next_step !== "complete"
    ? "Set up your domain"
    : session?.next_step === "plan"
    ? "Choose a plan"
    : session?.next_step === "template"
      ? "Choose a template"
      : session?.next_step === "domain"
        ? "Set up your domain"
        : "Continue setup";

  const mobileNavigation = [
    { label: "Home", href: toStaticHref("/"), icon: <FiHome aria-hidden="true" /> },
    { label: copy.nav.themes, href: themesHref, icon: <FiGrid aria-hidden="true" /> },
    { label: copy.nav.features, href: featuresHref, icon: <FiLayers aria-hidden="true" /> },
    { label: copy.nav.pricing, href: pricingHref || "#pricing", icon: <FiTag aria-hidden="true" /> },
    { label: copy.nav.faq, href: faqHref, icon: <FiHelpCircle aria-hidden="true" /> },
  ];

  return (
    <>
      <header
        ref={headerRef}
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-300 motion-reduce:transition-none ${
          !isHomePage || hasPassedHero || mobileMenuOpen
            ? "bg-[var(--landing-primary,#6D28D9)] shadow-lg shadow-black/10"
            : "bg-transparent"
        }`}
      >
      <nav
        aria-label="Global"
        className="mx-auto flex max-w-7xl items-center justify-center px-6 py-5 lg:justify-between lg:px-8"
      >
        <div className="flex lg:flex-1">
          <Link
            href={toStaticHref("/")}
            className="-m-1.5 inline-flex items-center gap-3 p-1.5"
            onClick={closeMobileMenu}
          >
            <Image
              src={brandLogo}
              alt={brandLabel + " logo"}
              width={180}
              height={42}
              className="h-9 w-auto max-w-[180px] object-contain sm:h-10"
              unoptimized
              priority
            />
          </Link>
        </div>

        <div className="hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((current) => !current)}
            className="-m-2.5 inline-flex cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/5 p-2.5 text-white"
          >
            <span className="sr-only">{mobileMenuOpen ? copy.common.closeMainMenu : copy.common.openMainMenu}</span>
            {mobileMenuOpen ? <FiX aria-hidden="true" className="size-6" /> : <FiMenu aria-hidden="true" className="size-6" />}
          </button>
        </div>

        <div className="hidden lg:flex lg:items-center lg:gap-x-10">
          {navigation.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={`text-sm font-medium text-white/80 transition hover:text-white ${
                pathname === item.href
                  ? "rounded-sm border border-white/20 bg-white/10 px-1.5 py-0.5"
                  : ""
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="hidden lg:flex lg:flex-1 lg:items-center lg:justify-end">
          <div className="mr-4 flex items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1">
            {LANDING_LANGUAGE_OPTIONS.map((option) => (
              <button
                key={option.code}
                type="button"
                onClick={() => handleLanguageChange(option.code)}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition ${
                  language === option.code ? "bg-white text-[#5423E7]" : "text-white/75 hover:text-white"
                }`}
                aria-pressed={language === option.code}
              >
                {option.label}
              </button>
            ))}
          </div>
          {isAuthenticated ? (
            <div className="flex items-center gap-4">
              <div className="relative">
                <Button
                  type="button"
                  variant="nav-text"
                  className="whitespace-nowrap px-0"
                  aria-expanded={resumeMenuOpen}
                  aria-haspopup="menu"
                  onClick={() => setResumeMenuOpen((current) => !current)}
                  iconRight={<FiChevronDown className="h-4 w-4" aria-hidden="true" />}
                >
                  Account
                </Button>
                {resumeMenuOpen ? (
                  <div
                    role="menu"
                    className="absolute right-0 top-full z-50 mt-3 w-60 rounded-2xl border border-white/15 bg-white p-2 text-[#121217] shadow-2xl shadow-black/25"
                  >
                    <p className="px-3 py-2 text-xs font-medium text-[#7d8798]">
                      Account menu
                    </p>
                    {resumeSetupHref ? (
                      <Link
                        href={resumeSetupHref}
                        role="menuitem"
                        onClick={() => setResumeMenuOpen(false)}
                        className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold text-[#5423E7] transition hover:bg-[#f4f0ff]"
                      >
                        {resumeStepLabel}
                        <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    ) : null}
                    <button
                      type="button"
                      role="menuitem"
                      disabled={isAdminHandoffLoading}
                      onClick={() => {
                        setResumeMenuOpen(false);
                        void handleOpenAdmin();
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[#30313a] transition hover:bg-[#f4f0ff] disabled:opacity-60"
                    >
                      {isAdminHandoffLoading ? "Opening admin..." : "Open admin"}
                      <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="mt-1 flex w-full items-center justify-between rounded-xl border-t border-[#edf0f4] px-3 py-3 text-left text-sm font-medium text-[#dc2626] transition hover:bg-[#fff5f5]"
                    >
                      {copy.auth.logout}
                      <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <AuthTriggerButton
                mode="signin"
                variant="nav-pill"
                iconRight={<ArrowRightIcon className="h-4 w-4 text-[#121217]" />}
              >
                {copy.auth.signIn}
              </AuthTriggerButton>
            </div>
          )}
        </div>
      </nav>

      {mobileMenuOpen ? (
        <div className="px-6 lg:hidden">
          <div className="mx-auto max-w-7xl rounded-3xl border border-white/10 bg-slate-950/90 p-6 shadow-2xl shadow-black/30 backdrop-blur">
            <div className="space-y-2">
              {navigation.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={closeMobileMenu}
                  className="block rounded-2xl px-4 py-3 text-base font-semibold text-white transition hover:bg-white/5"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="mt-6 border-t border-white/10 pt-6">
              {isAuthenticated ? (
                <div className="space-y-3">
                  <Button
                    type="button"
                    variant="menu-pill"
                    width="full"
                    aria-expanded={resumeMenuOpen}
                    aria-haspopup="menu"
                    onClick={() => setResumeMenuOpen((current) => !current)}
                    iconRight={<FiChevronDown className="h-4 w-4 text-[#121217]" aria-hidden="true" />}
                  >
                    Account
                  </Button>
                  {resumeMenuOpen ? (
                    <div className="space-y-1 rounded-2xl border border-white/10 bg-white/5 p-2" role="menu">
                      {resumeSetupHref ? (
                        <Link
                          href={resumeSetupHref}
                          role="menuitem"
                          onClick={closeMobileMenu}
                          className="block rounded-xl px-4 py-3 text-center text-base font-semibold text-white transition hover:bg-white/10"
                        >
                          {resumeStepLabel}
                        </Link>
                      ) : null}
                      <button
                        type="button"
                        role="menuitem"
                        disabled={isAdminHandoffLoading}
                        onClick={() => {
                          closeMobileMenu();
                          void handleOpenAdmin();
                        }}
                        className="block w-full rounded-xl px-4 py-3 text-center text-base font-semibold text-white transition hover:bg-white/10 disabled:opacity-60"
                      >
                        {isAdminHandoffLoading ? "Opening admin..." : "Open admin"}
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="block w-full rounded-xl px-4 py-3 text-center text-base font-semibold text-[#ffb4b4] transition hover:bg-[#fff5f5]/10"
                      >
                        {copy.auth.logout}
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="space-y-3">
                  <AuthTriggerButton
                    mode="signin"
                    onOpen={closeMobileMenu}
                    variant="menu-pill"
                    width="full"
                    iconRight={<ArrowRightIcon className="h-4 w-4 text-[#121217]" />}
                  >
                    {copy.auth.signIn}
                  </AuthTriggerButton>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
      </header>

      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-[#5423E7]/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_30px_rgba(0,0,0,0.18)] backdrop-blur-xl lg:hidden"
      >
        <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-center px-1">
          {mobileNavigation.map((item) => {
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex h-full flex-col items-center justify-center gap-0.5 px-0.5 text-[10px] font-semibold transition ${
                  isActive ? "text-white" : "text-white/60 hover:text-white"
                }`}
              >
                <span
                  className={`flex h-8 w-12 items-center justify-center rounded-2xl text-[20px] transition ${
                    isActive ? "bg-white/20 shadow-inner" : ""
                  }`}
                >
                  {item.icon}
                </span>
                <span className="max-w-full truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
