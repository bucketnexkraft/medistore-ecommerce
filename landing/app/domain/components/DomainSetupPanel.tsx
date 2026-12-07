"use client";
/* eslint-disable react-hooks/set-state-in-effect */

import { useEffect, useMemo, useState } from "react";
import { FiArrowRight, FiCheck, FiX } from "react-icons/fi";
import {
  buildAdminLoginUrl,
  getAuthHeaders,
  persistLandingAuth,
  readLandingAuth,
  requestAdminTransferCode,
} from "../../../shared/lib/auth";
import { getLandingAdminUrl } from "../../../shared/lib/domain-success";
import {
  buildManagedStoreDomain,
  buildManagedStoreUrl,
  extractStoreHandleFromDomain,
  isLocalHost,
  normalizeStoreDomainInput,
  resolveLocalStoreDomain,
  resolvePlatformRootDomain,
  resolveStoreProtocol,
  slugifyStoreHandle,
  type StorefrontDomainConfig,
} from "../../../shared/lib/storefront-domain";
import { type DomainMode } from "../_data/domainSetup";
import { getDomainCopy } from "../_data/domainCopy";
import { useLandingLanguage } from "../../../shared/lib/use-landing-language";
import CustomDomainFlow from "./CustomDomainFlow";

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api/v1";

function toBooleanFlag(value: unknown, fallback = false) {
  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "number") {
    return value === 1;
  }

  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();

    if (["1", "true", "yes", "on"].includes(normalized)) {
      return true;
    }

    if (["0", "false", "no", "off"].includes(normalized)) {
      return false;
    }
  }

  return fallback;
}

function StatusIcon() {
  return <FiCheck aria-hidden="true" className="h-3.5 w-3.5 text-[#16A34A]" />;
}

function DotIcon({ active }: { active: boolean }) {
  return (
    <span
      className={`h-2 w-2 rounded-full ${active ? "bg-[#7C3AED]" : "bg-white ring-1 ring-[#E5E7EB]"}`}
    />
  );
}

function ArrowIcon() {
  return <FiArrowRight aria-hidden="true" className="h-3.5 w-3.5" />;
}

function CloseIcon() {
  return <FiX aria-hidden="true" className="h-4 w-4" />;
}

export default function DomainSetupPanel() {
  const copy = getDomainCopy(useLandingLanguage());
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<DomainMode>("subdomain");
  const [storeConfig, setStoreConfig] = useState<StorefrontDomainConfig | null>(null);
  const [storeHandle, setStoreHandle] = useState("");
  const [customDomain, setCustomDomain] = useState("");
  const [useDemoData, setUseDemoData] = useState(false);
  const [checkingDomain, setCheckingDomain] = useState(false);
  const [savingStoreLink, setSavingStoreLink] = useState(false);
  const [domainStatus, setDomainStatus] = useState("");
  const [domainSuggestions, setDomainSuggestions] = useState<string[]>([]);
  const [readyModalOpen, setReadyModalOpen] = useState(false);
  const [savedStoreUrl, setSavedStoreUrl] = useState("");
  const [saveError, setSaveError] = useState("");
  const [currentHost, setCurrentHost] = useState("");

  const localEnvironment = useMemo(() => isLocalHost(currentHost), [currentHost]);
  const platformRootDomain = useMemo(
    () => resolvePlatformRootDomain(currentHost, storeConfig),
    [currentHost, storeConfig],
  );
  const localRootDomain = useMemo(
    () => resolveLocalStoreDomain(currentHost, storeConfig),
    [currentHost, storeConfig],
  );
  const managedSubdomainsEnabled = useMemo(
    () => toBooleanFlag(storeConfig?.managedSubdomainsEnabled, true),
    [storeConfig],
  );
  const customDomainsEnabled = useMemo(
    () => toBooleanFlag(storeConfig?.customDomainsEnabled, true),
    [storeConfig],
  );
  const resolvedProtocol = useMemo(
    () => resolveStoreProtocol(currentHost, storeConfig),
    [currentHost, storeConfig],
  );
  const domainMode = useMemo(
    () => (mode === "custom" ? "custom" : "subdomain"),
    [mode],
  );
  const managedStoreSuffix = useMemo(
    () => (localEnvironment ? localRootDomain : platformRootDomain),
    [localEnvironment, localRootDomain, platformRootDomain],
  );
  const normalizedHandle = useMemo(
    () =>
      domainMode === "subdomain"
        ? slugifyStoreHandle(storeHandle)
        : normalizeStoreDomainInput(storeHandle),
    [domainMode, storeHandle],
  );
  const activeStoreDomain = useMemo(
    () =>
      domainMode === "subdomain"
        ? buildManagedStoreDomain(normalizedHandle, managedStoreSuffix)
        : normalizeStoreDomainInput(customDomain),
    [customDomain, domainMode, managedStoreSuffix, normalizedHandle],
  );
  const previewUrl = useMemo(
    () => buildManagedStoreUrl(activeStoreDomain, currentHost, storeConfig),
    [activeStoreDomain, currentHost, storeConfig],
  );
  const [authSnapshot, setAuthSnapshot] = useState<ReturnType<typeof readLandingAuth>>(null);

  const redirectToAdminLogin = async () => {
    const auth = readLandingAuth();

    if (auth?.token) {
      try {
        const transfer = await requestAdminTransferCode(auth.token);
        const transferCode = String(transfer.transfer_code || "").trim();

        if (transferCode) {
          window.location.replace(buildAdminLoginUrl(transferCode));
          return;
        }
      } catch {
        // Fall back to the normal login page if the handoff cannot be issued.
      }
    }

    window.location.replace(getLandingAdminUrl());
  };

  useEffect(() => {
    setCurrentHost(window.location.hostname);
    setAuthSnapshot(readLandingAuth());
  }, []);

  const canCheckDomain =
    domainMode === "subdomain" &&
    Boolean(authSnapshot?.token) &&
    Boolean(authSnapshot?.user?.company_id) &&
    activeStoreDomain.length >= 4;
  const visibleCheckingDomain = canCheckDomain && checkingDomain;
  const visibleDomainStatus = canCheckDomain ? domainStatus : "";
  const visibleDomainSuggestions = canCheckDomain ? domainSuggestions : [];
  const showDomainTabs = managedSubdomainsEnabled && customDomainsEnabled;
  const availabilityTone =
    visibleDomainStatus === "Store domain is available."
      ? "success"
      : visibleDomainStatus
        ? "warning"
        : "neutral";
  const isDomainUnavailable =
    canCheckDomain &&
    activeStoreDomain.trim() !== "" &&
    visibleDomainStatus !== "" &&
    visibleDomainStatus !== "Store domain is available.";

  const handleSaveStoreLink = async (domainOverride?: string) => {
    if (savingStoreLink) {
      return;
    }

    const auth = readLandingAuth();
    const companyId = auth?.user?.company_id;

    if (!auth?.token || !companyId) {
      setSaveError(copy.signInFirst);
      return;
    }

    const domainToSave = normalizeStoreDomainInput(domainOverride || activeStoreDomain);

    if (!domainToSave) {
      setSaveError(
        domainMode === "subdomain"
          ? copy.enterStoreHandle
          : copy.enterCustomDomainError,
      );
      return;
    }

    if (isDomainUnavailable) {
      setSaveError(copy.chooseAvailableLink);
      return;
    }

    setSavingStoreLink(true);
    setSaveError("");
    setReadyModalOpen(false);

    try {
      const response = await fetch(`${apiBaseUrl}/backoffice/companies/${companyId}/info`, {
        method: "PUT",
        headers: {
          ...getAuthHeaders(auth.token),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          domain: domainToSave,
          seed_demo_data: useDemoData,
        }),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok || !payload?.status) {
        throw new Error(payload?.msg || payload?.message || copy.failedSaveLink);
      }

      const savedDomain = String(payload?.data?.domain || domainToSave).trim();

      persistLandingAuth({
        ...auth,
        user: auth.user ? { ...auth.user, domain: savedDomain } : auth.user,
        needs_domain_setup: false,
        next_step: "complete",
        next_step_url: null,
      });

      await redirectToAdminLogin();
    } catch (caughtError) {
      setSaveError(
        caughtError instanceof Error ? caughtError.message : copy.failedSaveLink,
      );
    } finally {
      setSavingStoreLink(false);
    }
  };

  const validateCustomDomainStore = async (storeDomain: string) => {
    const auth = readLandingAuth();
    const companyId = auth?.user?.company_id;

    if (!auth?.token || !companyId) {
      throw new Error(copy.signInFirst);
    }

    const response = await fetch(
      `${apiBaseUrl}/backoffice/companies/${companyId}/custom-domain/validate-store`,
      {
        method: "POST",
        headers: {
          ...getAuthHeaders(auth.token),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ store_domain: storeDomain }),
      },
    );
    const payload = await response.json().catch(() => null);

    if (!response.ok || !payload?.status) {
      throw new Error(payload?.msg || copy.unableToValidateStore);
    }

    return {
      valid: Boolean(payload?.data?.valid),
      message: String(payload?.data?.message || ""),
      suggestions: Array.isArray(payload?.data?.suggestions)
        ? payload.data.suggestions.map((item: unknown) => String(item || "")).filter(Boolean)
        : [],
    };
  };

  const checkDomainAvailability = async (domain: string) => {
    const auth = readLandingAuth();
    const companyId = auth?.user?.company_id;

    if (!auth?.token || !companyId) {
      throw new Error(copy.signInFirst);
    }

    const response = await fetch(
      `${apiBaseUrl}/backoffice/companies/${companyId}/domain-availability?domain=${encodeURIComponent(domain)}`,
      {
        headers: getAuthHeaders(auth.token),
      },
    );
    const payload = await response.json().catch(() => null);

    if (!response.ok || !payload?.status) {
      throw new Error(copy.unableToCheckDomain);
    }

    return { available: Boolean(payload?.data?.available) };
  };

  const connectCustomDomain = async ({
    customDomain: domainToConnect,
    storeDomain,
    verificationToken,
  }: {
    customDomain: string;
    storeDomain: string;
    verificationToken: string;
  }) => {
    const auth = readLandingAuth();
    const companyId = auth?.user?.company_id;

    if (!auth?.token || !companyId) {
      setSaveError(copy.signInFirst);
      return;
    }

    setSavingStoreLink(true);
    setSaveError("");

    try {
      const storeDomainResponse = await fetch(
        `${apiBaseUrl}/backoffice/companies/${companyId}/info`,
        {
          method: "PUT",
          headers: {
            ...getAuthHeaders(auth.token),
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ domain: storeDomain }),
        },
      );
      const storeDomainPayload = await storeDomainResponse.json().catch(() => null);

      if (!storeDomainResponse.ok || !storeDomainPayload?.status) {
        throw new Error(
          storeDomainPayload?.msg || copy.failedSelectedDomain,
        );
      }

      persistLandingAuth({
        ...auth,
        user: auth.user ? { ...auth.user, domain: storeDomain } : auth.user,
        needs_domain_setup: false,
        next_step: "complete",
        next_step_url: null,
      });

      const response = await fetch(
        `${apiBaseUrl}/backoffice/companies/${companyId}/custom-domain/connect`,
        {
          method: "POST",
          headers: {
            ...getAuthHeaders(auth.token),
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            custom_domain: domainToConnect,
            store_domain: storeDomain,
            verification_token: verificationToken,
          }),
        },
      );
      const payload = await response.json().catch(() => null);

      if (!response.ok || !payload?.status) {
        throw new Error(payload?.msg || copy.failedConnectDomain);
      }

      setStoreHandle(
        extractStoreHandleFromDomain(storeDomain, platformRootDomain) || storeDomain,
      );
      setCustomDomain(String(payload?.data?.custom_domain || domainToConnect));
      await redirectToAdminLogin();
    } catch (caughtError) {
      setSaveError(
        caughtError instanceof Error ? caughtError.message : copy.failedConnectDomain,
      );
    } finally {
      setSavingStoreLink(false);
    }
  };

  useEffect(() => {
    let active = true;

    const bootstrap = async () => {
      setLoading(true);

      try {
        const auth = readLandingAuth();
        const companyId = auth?.user?.company_id;
        const configRequest = fetch(`${apiBaseUrl}/landing/settings/ecommerce_store`);
        const companyRequest = auth?.token && companyId
          ? fetch(`${apiBaseUrl}/backoffice/companies/${companyId}`, {
              headers: getAuthHeaders(auth.token),
            })
          : null;
        const [configResponse, companyResponse] = await Promise.all([
          configRequest,
          companyRequest,
        ]);
        const configPayload = await configResponse.json().catch(() => null);

        const nextConfig = configResponse.ok && configPayload?.status ? configPayload.data : null;

        if (!active) {
          return;
        }

        if (nextConfig) {
          setStoreConfig({
            platformStoreDomain: nextConfig?.platform_store_domain || null,
            storefrontLocalDomain: nextConfig?.storefront_local_domain || null,
            defaultStoreProtocol: nextConfig?.default_store_protocol || null,
            managedSubdomainsEnabled: nextConfig?.managed_subdomains_enabled,
            customDomainsEnabled: nextConfig?.custom_domains_enabled,
            autoGenerateStoreLinks: nextConfig?.auto_generate_store_links,
            companyNameAsSubdomain: nextConfig?.company_name_as_subdomain,
            showStoreLinkDuringOnboarding: nextConfig?.show_store_link_during_onboarding,
            storeLinkHelpText: nextConfig?.store_link_help_text || null,
            customDomainHelpText: nextConfig?.custom_domain_help_text || null,
          });
        }

        if (auth?.token && companyId && companyResponse) {
          const companyPayload = await companyResponse.json().catch(() => null);

          if (!active) {
            return;
          }

          if (companyResponse.ok && companyPayload?.status) {
            const existingDomain = String(companyPayload?.data?.domain || "").trim();
            const existingCustomDomain = String(
              companyPayload?.data?.custom_domain || "",
            ).trim();
            const nextPlatformDomain = resolvePlatformRootDomain(currentHost, {
              platformStoreDomain: nextConfig?.platform_store_domain || null,
            });
            const nextLocalDomain = resolveLocalStoreDomain(currentHost, {
              storefrontLocalDomain: nextConfig?.storefront_local_domain || null,
              platformStoreDomain: nextConfig?.platform_store_domain || null,
            });
            const nextManagedSubdomainsEnabled = toBooleanFlag(
              nextConfig?.managed_subdomains_enabled,
              true,
            );
            const existingManagedHandle =
              extractStoreHandleFromDomain(
                existingDomain,
                localEnvironment ? nextLocalDomain : nextPlatformDomain,
              ) || extractStoreHandleFromDomain(existingDomain, nextPlatformDomain);
            const initialHandle =
              nextManagedSubdomainsEnabled
                ? existingManagedHandle
                : existingDomain;

            setStoreHandle(initialHandle || "");

            if (existingDomain) {
              const nextSavedUrl = buildManagedStoreUrl(existingCustomDomain || existingDomain, currentHost, {
                platformStoreDomain: nextConfig?.platform_store_domain || null,
                storefrontLocalDomain: nextConfig?.storefront_local_domain || null,
                defaultStoreProtocol: nextConfig?.default_store_protocol || null,
              });

              setSavedStoreUrl(nextSavedUrl);
              setCustomDomain(existingCustomDomain);
              if (!existingManagedHandle) {
                setCustomDomain(existingCustomDomain || existingDomain);
              }

              if (!nextManagedSubdomainsEnabled) {
                setMode("custom");
              }
            }
          }
        } else {
          setStoreHandle("");
        }

        if (nextConfig) {
          const nextManagedSubdomainsEnabled = toBooleanFlag(
            nextConfig?.managed_subdomains_enabled,
            true,
          );
          const nextCustomDomainsEnabled = toBooleanFlag(
            nextConfig?.custom_domains_enabled,
            true,
          );

          if (nextManagedSubdomainsEnabled && !nextCustomDomainsEnabled) {
            setMode("subdomain");
          } else if (!nextManagedSubdomainsEnabled && nextCustomDomainsEnabled) {
            setMode("custom");
          }
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void bootstrap();

    return () => {
      active = false;
    };
  }, [currentHost, localEnvironment]);

  useEffect(() => {
    const auth = readLandingAuth();
    const companyId = auth?.user?.company_id;

    if (
      domainMode !== "subdomain" ||
      !auth?.token ||
      !companyId ||
      activeStoreDomain.length < 4
    ) {
      return;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(async () => {
      setCheckingDomain(true);

      try {
        const response = await fetch(
          `${apiBaseUrl}/backoffice/companies/${companyId}/domain-availability?domain=${encodeURIComponent(activeStoreDomain)}`,
          {
            method: "GET",
            headers: getAuthHeaders(auth.token),
            signal: controller.signal,
          },
        );

        const payload = await response.json().catch(() => null);

        if (!response.ok || !payload?.status) {
          throw new Error(copy.unableToCheckStoreLink);
        }

        setDomainStatus(String(payload?.data?.message || ""));
        const suggestions = Array.isArray(payload?.data?.suggestions)
          ? payload.data.suggestions
              .map((item: unknown) => String(item || "").trim())
              .filter(Boolean)
          : [];
        setDomainSuggestions(suggestions);
      } catch (caughtError) {
        if ((caughtError as Error)?.name === "AbortError") {
          return;
        }

        setDomainStatus("");
        setDomainSuggestions([]);
      } finally {
        setCheckingDomain(false);
      }
    }, 300);

    return () => {
      controller.abort();
      window.clearTimeout(timeoutId);
    };
  }, [activeStoreDomain, domainMode]);

  if (loading) {
    return (
      <div className="mx-auto mt-8 max-w-[1162px] rounded-[20px] border border-[#E5E7EB] bg-white p-4 shadow-[0_16px_40px_rgba(17,24,39,0.05)] sm:p-5">
        <div className="space-y-5">
          <div className="flex gap-3">
            <div className="h-12 w-32 animate-pulse rounded-[10px] bg-[#F3F4F6]" />
            <div className="h-12 w-36 animate-pulse rounded-[10px] bg-[#F3F4F6]" />
          </div>
          <div className="h-12 w-60 animate-pulse rounded-[12px] bg-[#F3F4F6]" />
          <div className="h-[420px] animate-pulse rounded-[16px] border border-[#ECE7F5] bg-[#FAFAFB]" />
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="mx-auto mt-8 max-w-[1162px] rounded-[20px] border border-[#E5E7EB] bg-white p-4 shadow-[0_16px_40px_rgba(17,24,39,0.05)] sm:p-5">
        <div className="flex w-full flex-wrap gap-3 rounded-[16px]">
          {showDomainTabs ? (
            <>
              <button
                type="button"
                aria-pressed={domainMode === "subdomain"}
                onClick={() => setMode("subdomain")}
                className={`inline-flex min-w-[132px] cursor-pointer items-center gap-2 rounded-[10px] border px-4 py-3 text-[12px] font-medium leading-none transition ${
                  domainMode === "subdomain"
                    ? "border-[#E5E7EB] bg-[#F6F2FF] text-[#212124]"
                    : "border-[#E5E7EB] bg-white text-[#8B8BA3]"
                }`}
              >
                <DotIcon active={domainMode === "subdomain"} />
                <span>{copy.subdomain}</span>
              </button>

              <button
                type="button"
                aria-pressed={domainMode === "custom"}
                onClick={() => setMode("custom")}
                className={`inline-flex min-w-[136px] cursor-pointer items-center gap-2 rounded-[10px] border px-4 py-3 text-[12px] font-medium leading-none transition ${
                  domainMode === "custom"
                    ? "border-[#E5E7EB] bg-[#F6F2FF] text-[#212124]"
                    : "border-[#E5E7EB] bg-white text-[#8B8BA3]"
                }`}
              >
                <DotIcon active={domainMode === "custom"} />
                <span>{copy.customDomain}</span>
              </button>
            </>
          ) : null}
        </div>

        {domainMode === "subdomain" ? (
          <div className="mt-6 overflow-hidden rounded-[18px] border border-[#ECE7F5] bg-white">
            <div className="border-b border-[#ECE7F5] bg-[linear-gradient(135deg,#FBF9FF_0%,#FFFFFF_62%,#F4FAF7_100%)] px-5 py-6 sm:px-7">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7C3AED]">
                {copy.instantStorefront}
              </p>
              <h2 className="mt-2 text-[24px] font-semibold tracking-[-0.04em] text-[#212124]">
                {copy.chooseAddress}
              </h2>
              <p className="mt-2 max-w-[620px] text-[12px] leading-5 text-[#72727E]">
                {copy.chooseAddressSubtitle}
              </p>
            </div>

            <div className="p-5 sm:p-7">
              <label className="block text-[12px] font-semibold text-[#212124]" htmlFor="managed-store-handle">
                {copy.storeName}
              </label>
              <div className="mt-2 flex min-w-0 overflow-hidden rounded-[13px] border border-[#DED9E8] bg-[#FCFCFD] transition focus-within:border-[#9F7AEA] focus-within:ring-4 focus-within:ring-[#7C3AED]/5">
                <span className="hidden items-center border-r border-[#E6E3EB] bg-[#F6F4F8] px-4 text-[11px] font-medium text-[#72727E] sm:flex">
                  {resolvedProtocol}://
                </span>
                <input
                  id="managed-store-handle"
                  type="text"
                  value={storeHandle}
                  onChange={(event) => {
                    setStoreHandle(slugifyStoreHandle(event.target.value));
                    setDomainStatus("");
                    setDomainSuggestions([]);
                  }}
                  placeholder={copy.storeNamePlaceholder}
                  className="h-13 min-w-0 flex-1 bg-transparent px-4 text-[15px] font-semibold text-[#212124] outline-none placeholder:font-normal placeholder:text-[#B6B6C0]"
                />
                <span className="flex max-w-[48%] items-center border-l border-[#E6E3EB] bg-[#F6F4F8] px-3 text-[10px] font-medium text-[#5F5F69] sm:max-w-none sm:px-4 sm:text-[11px]">
                  .{managedStoreSuffix}
                </span>
              </div>

              <div className="mt-3 flex min-h-7 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[10px] leading-4 text-[#8B8BA3]">{copy.publicHint}</p>
                {visibleCheckingDomain ? (
                  <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#F3F4F6] px-3 py-2 text-[10px] font-semibold text-[#5F5F69]">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#9CA3AF]" />
                    {copy.checking}
                  </span>
                ) : visibleDomainStatus ? (
                  <span className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-2 text-[10px] font-semibold ${availabilityTone === "success" ? "bg-[#E8F7EE] text-[#187844]" : "bg-[#FDECEC] text-[#B42318]"}`}>
                    {availabilityTone === "success" ? <StatusIcon /> : <FiX className="h-3.5 w-3.5" />}
                    {availabilityTone === "success" ? copy.available : visibleDomainStatus}
                  </span>
                ) : null}
              </div>

              {isDomainUnavailable && visibleDomainSuggestions.length > 0 ? (
                <div className="mt-5 rounded-[14px] border border-[#E6E3EB] bg-[#FAF9FC] p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#72727E]">{copy.availableAlternatives}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {visibleDomainSuggestions.map((suggestion) => {
                      const suggestedHandle = extractStoreHandleFromDomain(suggestion, managedStoreSuffix);

                      return (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => {
                            setStoreHandle(suggestedHandle || suggestion.split(".")[0] || suggestion);
                            setDomainStatus("");
                            setDomainSuggestions([]);
                          }}
                          className="rounded-full border border-[#D8C6FF] bg-white px-3 py-2 text-[10px] font-semibold text-[#6D28D9] transition hover:bg-[#F4EDFF]"
                        >
                          {suggestedHandle || suggestion}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              <div className="mt-5 flex flex-col gap-4 border-t border-[#EEEBF2] pt-5 sm:flex-row sm:items-center sm:justify-between">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={useDemoData}
                    onChange={(event) => setUseDemoData(event.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-[#C4B5FD] text-[#7C3AED] focus:ring-[#7C3AED]"
                  />
                  <span>
                    <span className="block text-[11px] font-semibold text-[#212124]">{copy.useDemo}</span>
                    <span className="mt-1 block max-w-[500px] text-[10px] leading-4 text-[#8B8BA3]">{copy.addSampleData}</span>
                  </span>
                </label>

                <button
                  type="button"
                  onClick={() => void handleSaveStoreLink()}
                  disabled={savingStoreLink || !normalizedHandle || isDomainUnavailable || visibleCheckingDomain}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#7C3AED] px-5 py-3 text-[12px] font-semibold text-white shadow-[0_12px_28px_rgba(124,58,237,0.24)] transition hover:bg-[#6D28D9] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <span>{savingStoreLink ? copy.saving : copy.save}</span>
                  <ArrowIcon />
                </button>
              </div>
              {saveError ? <p className="mt-3 text-right text-[11px] font-medium text-[#B42318]">{saveError}</p> : null}
            </div>
          </div>
        ) : (
          <CustomDomainFlow
            initialDomain={customDomain}
            initialStoreName={storeHandle}
            platformTarget={
              process.env.NEXT_PUBLIC_CUSTOM_DOMAIN_CNAME_TARGET || platformRootDomain
            }
            saving={savingStoreLink}
            saveError={saveError}
            validateStore={validateCustomDomainStore}
            checkDomainAvailability={checkDomainAvailability}
            onConnect={connectCustomDomain}
          />
        )}
      </div>

      {readyModalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/45 px-4 py-8 backdrop-blur-sm"
          role="presentation"
          onClick={() => setReadyModalOpen(false)}
        >
          <div
            className="relative w-full max-w-[560px] overflow-hidden rounded-[28px] border border-[#EADFD5] bg-[#FCFBF7] shadow-[0_30px_90px_rgba(17,24,39,0.24)]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="site-ready-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close site ready modal"
              onClick={() => setReadyModalOpen(false)}
              className="absolute right-5 top-5 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#EADFD5] bg-white text-[#4B5563] transition hover:border-[#7C3AED] hover:text-[#7C3AED]"
            >
              <CloseIcon />
            </button>

            <div className="bg-white px-7 pb-6 pt-8 sm:px-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#D8C6FF] bg-[#F4EDFF] px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7C3AED]">
                <StatusIcon />
                {copy.siteReady}
              </div>

              <h2
                id="site-ready-title"
                className="mt-5 text-[34px] font-semibold leading-[1.05] tracking-[-0.05em] text-[#212124]"
              >
                {copy.readyTitle}
              </h2>
              <p className="mt-3 max-w-[440px] text-[14px] leading-6 tracking-[-0.02em] text-[#5A5A59]">
                {copy.readySubtitle}
              </p>
            </div>

            <div className="px-7 py-6 sm:px-8">
              <div className="rounded-[18px] border border-[#D8C6FF] bg-[#F4EDFF] p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8B8BA3]">
                  {copy.storeUrl}
                </p>
                <p className="mt-2 break-all text-[20px] font-semibold leading-tight tracking-[-0.04em] text-[#7C3AED]">
                  {savedStoreUrl || previewUrl || `${resolvedProtocol}://your-store-link`}
                </p>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setReadyModalOpen(false)}
                  className="inline-flex justify-center rounded-full border border-[#EADFD5] bg-white px-5 py-3 text-[12px] font-semibold text-[#212124] transition hover:border-[#7C3AED]"
                >
                  {copy.keepEditing}
                </button>
                <a
                  href={savedStoreUrl || previewUrl || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex justify-center rounded-full bg-[#7C3AED] px-5 py-3 text-[12px] font-semibold text-white shadow-[0_12px_28px_rgba(124,58,237,0.24)] transition hover:bg-[#6D28D9]${
                    savedStoreUrl || previewUrl ? "" : " pointer-events-none opacity-60"
                  }`}
                >
                  {copy.openStore}
                </a>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
