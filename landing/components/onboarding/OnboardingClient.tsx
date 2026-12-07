"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  HAS_CONFIGURED_LANDING_ADMIN_URL,
  buildAdminLoginUrl,
  getAuthHeaders,
  persistLandingAuth,
  readLandingAuth,
  readLandingStoreSelection,
  requestAdminTransferCode,
} from "../../shared/lib/auth";
import { isStaticExport } from "../../shared/lib/static-export";
import {
  buildManagedStoreDomain,
  buildManagedStoreUrl,
  extractStoreHandleFromDomain,
  isLocalHost,
  normalizeHost,
  normalizeStoreDomainInput,
  resolveLocalStoreDomain,
  resolvePlatformRootDomain,
  resolveStoreProtocol,
  slugifyStoreHandle,
  type StorefrontDomainConfig,
} from "../../shared/lib/storefront-domain";

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api/v1";

function readQueryState() {
  if (typeof window === "undefined") {
    return "";
  }

  return new URLSearchParams(window.location.search).get("plan_payment") || "";
}

function extractSuggestions(payload: any): string[] {
  const suggestions = payload?.data?.suggestions;

  return Array.isArray(suggestions)
    ? suggestions.map((item) => String(item || "").trim()).filter(Boolean)
    : [];
}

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

export default function OnboardingClient() {
  const [loading, setLoading] = useState(true);
  const [savingStoreLink, setSavingStoreLink] = useState(false);
  const [launchingSite, setLaunchingSite] = useState(false);
  const [launchUrl, setLaunchUrl] = useState("");
  const [copyState, setCopyState] = useState<"idle" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [storeHandle, setStoreHandle] = useState("");
  const [activeDomainTab, setActiveDomainTab] = useState<"subdomain" | "custom">("subdomain");
  const [storeConfig, setStoreConfig] = useState<StorefrontDomainConfig | null>(null);
  const [domainStatus, setDomainStatus] = useState("");
  const [domainSuggestions, setDomainSuggestions] = useState<string[]>([]);
  const [checkingDomain, setCheckingDomain] = useState(false);
  const [savedStoreUrl, setSavedStoreUrl] = useState("");
  const [storeLinkSaved, setStoreLinkSaved] = useState(false);
  const [paymentState, setPaymentState] = useState("");
  const [currentHost, setCurrentHost] = useState("");
  const platformRootDomain = useMemo(
    () => resolvePlatformRootDomain(currentHost, storeConfig),
    [currentHost, storeConfig],
  );
  const localRootDomain = useMemo(
    () => resolveLocalStoreDomain(currentHost, storeConfig),
    [currentHost, storeConfig],
  );
  const localEnvironment = useMemo(() => isLocalHost(currentHost), [currentHost]);
  const managedSubdomainsEnabled = useMemo(
    () => toBooleanFlag(storeConfig?.managedSubdomainsEnabled, true),
    [storeConfig],
  );
  const customDomainsEnabled = useMemo(
    () => toBooleanFlag(storeConfig?.customDomainsEnabled, true),
    [storeConfig],
  );
  const autoGenerateStoreLinks = useMemo(
    () => toBooleanFlag(storeConfig?.autoGenerateStoreLinks, true),
    [storeConfig],
  );
  const companyNameAsSubdomain = useMemo(
    () => toBooleanFlag(storeConfig?.companyNameAsSubdomain, true),
    [storeConfig],
  );
  const domainMode = useMemo(
    () => (activeDomainTab === "custom" ? "custom" : "subdomain"),
    [activeDomainTab],
  );
  const normalizedHandle = useMemo(
    () =>
      domainMode === "subdomain"
        ? slugifyStoreHandle(storeHandle)
        : normalizeStoreDomainInput(storeHandle),
    [domainMode, storeHandle],
  );
  const managedStoreDomain = useMemo(
    () =>
      domainMode === "subdomain"
        ? buildManagedStoreDomain(
            normalizedHandle,
            localEnvironment ? localRootDomain : platformRootDomain,
          )
        : normalizeStoreDomainInput(storeHandle),
    [domainMode, localEnvironment, localRootDomain, normalizedHandle, platformRootDomain, storeHandle],
  );
  const resolvedProtocol = useMemo(
    () => resolveStoreProtocol(currentHost, storeConfig),
    [currentHost, storeConfig],
  );
  const managedStoreSuffix = useMemo(() => {
    if (domainMode !== "subdomain") {
      return "";
    }

    return localEnvironment ? localRootDomain : platformRootDomain;
  }, [domainMode, localEnvironment, localRootDomain, platformRootDomain]);
  const helperText = useMemo(() => {
    if (domainMode === "subdomain") {
      if (storeConfig?.storeLinkHelpText) {
        return String(storeConfig.storeLinkHelpText);
      }

      return localEnvironment
        ? `We will create a preview link like ${managedStoreDomain || `cartbd.${localRootDomain}`} on this machine.`
        : `We will instantly create a live store link like ${managedStoreDomain || `cartbd.${platformRootDomain}`} without asking for customer DNS setup.`;
    }

    if (storeConfig?.customDomainHelpText) {
      return String(storeConfig.customDomainHelpText);
    }

    return customDomainsEnabled
      ? "Enter the custom domain or subdomain you want to connect for this store."
      : "Store links are currently managed manually by the platform team.";
  }, [
    customDomainsEnabled,
    localEnvironment,
    localRootDomain,
    managedStoreDomain,
    domainMode,
    platformRootDomain,
    storeConfig,
  ]);
  const previewUrl = useMemo(
    () => buildManagedStoreUrl(managedStoreDomain, currentHost, storeConfig),
    [currentHost, managedStoreDomain, storeConfig],
  );
  const [authSnapshot, setAuthSnapshot] = useState<ReturnType<typeof readLandingAuth>>(null);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setPaymentState(readQueryState());
      setCurrentHost(normalizeHost(window.location.hostname));
      setAuthSnapshot(readLandingAuth());
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  const canCheckDomain =
    domainMode === "subdomain" &&
    Boolean(authSnapshot?.token) &&
    Boolean(authSnapshot?.user?.company_id) &&
    managedStoreDomain.length >= 4;
  const visibleCheckingDomain = canCheckDomain && checkingDomain;
  const visibleDomainStatus = canCheckDomain ? domainStatus : "";
  const visibleDomainSuggestions = canCheckDomain ? domainSuggestions : [];
  const availabilityTone =
    visibleDomainStatus === "Store domain is available."
      ? "success"
      : visibleDomainStatus
        ? "warning"
        : "neutral";
  const showDomainTabs = managedSubdomainsEnabled && customDomainsEnabled;

  const openStorefrontWindow = (url: string) => {
    if (typeof window === "undefined") {
      return false;
    }

    const openedWindow = window.open(url, "_blank", "noopener,noreferrer");
    return Boolean(openedWindow);
  };

  useEffect(() => {
    if (!launchingSite || !launchUrl) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      const opened = openStorefrontWindow(launchUrl);
      setSavedStoreUrl(launchUrl);
      setStoreLinkSaved(true);
      setLaunchingSite(false);
      setLaunchUrl("");
      setMessage("Store link saved successfully. Your storefront opened in a new tab.");

      if (!opened) {
        setWarning(
          "New tab automatically open hoyni. Nicher 'Open storefront' button diye store open korte parben.",
        );
      }
    }, 2200);

    return () => window.clearTimeout(timeoutId);
  }, [launchUrl, launchingSite]);

  useEffect(() => {
    const bootstrap = async () => {
      const auth = readLandingAuth();
      const selection = readLandingStoreSelection();

      if (!auth?.token || !auth?.user?.company_id) {
        setError("Please sign in first to continue store setup.");
        setLoading(false);
        return;
      }

      try {
        if (
          (paymentState === "success" || paymentState === "already_paid") &&
          !selection?.templateId &&
          !auth.selected_e_template_id
        ) {
          const nextUrl = `/onboarding/ecommerce-setup?plan_payment=${paymentState}`;
          window.location.assign(`/template-selection?afterPayment=1&next=${encodeURIComponent(nextUrl)}`);
          return;
        }

        if (
          (paymentState === "success" || paymentState === "already_paid") &&
          selection?.templateId &&
          selection?.categoryId &&
          String(auth.selected_e_template_id || "") !==
            String(selection.templateId)
        ) {
          const applyResponse = await fetch(
            `${apiBaseUrl}/storefront/ecommerce-setup/apply-template`,
            {
              method: "POST",
              headers: {
                ...getAuthHeaders(auth.token),
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                template_id: selection.templateId,
                category_id: selection.categoryId,
              }),
            },
          );

          const applyPayload = await applyResponse.json().catch(() => null);

          if (!applyResponse.ok || !applyPayload?.status) {
            throw new Error(
              applyPayload?.message || "Failed to save the selected template.",
            );
          }

          persistLandingAuth({
            ...auth,
            selected_e_template_id:
              applyPayload?.data?.template?.id || selection.templateId,
            ecommerce_setup_completed_at:
              applyPayload?.data?.company?.ecommerce_setup_completed_at ||
              auth.ecommerce_setup_completed_at ||
              null,
            needs_ecommerce_setup: false,
          });

          setMessage(
            "Payment completed and selected template saved successfully. Now reserve your store link.",
          );
        } else if (paymentState === "success" || paymentState === "already_paid") {
          setMessage("Payment completed successfully. Now reserve your store link.");
        }

        const companyResponse = await fetch(
          `${apiBaseUrl}/backoffice/companies/${auth.user.company_id}`,
          {
            headers: getAuthHeaders(auth.token),
          },
        );
        const configResponse = await fetch(
          `${apiBaseUrl}/landing/settings/ecommerce_store`,
        );
        const companyPayload = await companyResponse.json().catch(() => null);
        const configPayload = await configResponse.json().catch(() => null);

        if (configResponse.ok && configPayload?.status) {
          const nextConfigData = configPayload?.data || {};
          setStoreConfig({
            platformStoreDomain: nextConfigData?.platform_store_domain || null,
            storefrontLocalDomain: nextConfigData?.storefront_local_domain || null,
            defaultStoreProtocol: nextConfigData?.default_store_protocol || null,
            managedSubdomainsEnabled: nextConfigData?.managed_subdomains_enabled,
            customDomainsEnabled: nextConfigData?.custom_domains_enabled,
            autoGenerateStoreLinks: nextConfigData?.auto_generate_store_links,
            companyNameAsSubdomain: nextConfigData?.company_name_as_subdomain,
            showStoreLinkDuringOnboarding: nextConfigData?.show_store_link_during_onboarding,
            storeLinkHelpText: nextConfigData?.store_link_help_text || null,
            customDomainHelpText: nextConfigData?.custom_domain_help_text || null,
          });

          const nextManagedSubdomainsEnabled = toBooleanFlag(
            nextConfigData?.managed_subdomains_enabled,
            true,
          );
          const nextCustomDomainsEnabled = toBooleanFlag(
            nextConfigData?.custom_domains_enabled,
            true,
          );

          if (nextManagedSubdomainsEnabled && !nextCustomDomainsEnabled) {
            setActiveDomainTab("subdomain");
          } else if (!nextManagedSubdomainsEnabled && nextCustomDomainsEnabled) {
            setActiveDomainTab("custom");
          }
        }

        if (companyResponse.ok && companyPayload?.status) {
          const nextCompanyName = String(companyPayload?.data?.name || "").trim();
          const existingDomain = String(companyPayload?.data?.domain || "").trim();
          const nextConfigData = configPayload?.data || {};
          const nextManagedSubdomainsEnabled = toBooleanFlag(
            nextConfigData?.managed_subdomains_enabled,
            true,
          );
          const nextAutoGenerateStoreLinks = toBooleanFlag(
            nextConfigData?.auto_generate_store_links,
            true,
          );
          const nextCompanyNameAsSubdomain = toBooleanFlag(
            nextConfigData?.company_name_as_subdomain,
            true,
          );
          const nextPlatformDomain = resolvePlatformRootDomain(currentHost, {
            platformStoreDomain: nextConfigData?.platform_store_domain || null,
          });
          const nextLocalDomain = resolveLocalStoreDomain(currentHost, {
            storefrontLocalDomain: nextConfigData?.storefront_local_domain || null,
            platformStoreDomain: nextConfigData?.platform_store_domain || null,
          });
          const initialHandle =
            nextManagedSubdomainsEnabled
              ? extractStoreHandleFromDomain(
                  existingDomain,
                  localEnvironment ? nextLocalDomain : nextPlatformDomain,
                ) ||
                extractStoreHandleFromDomain(existingDomain, nextPlatformDomain) ||
                ((nextAutoGenerateStoreLinks || nextCompanyNameAsSubdomain)
                  ? slugifyStoreHandle(nextCompanyName) ||
                    slugifyStoreHandle(String(auth?.user?.first_name || ""))
                  : "")
              : existingDomain;

          setCompanyName(nextCompanyName);
          setStoreHandle(initialHandle);

          if (existingDomain) {
            const nextSavedUrl = buildManagedStoreUrl(existingDomain, currentHost, {
              platformStoreDomain: nextConfigData?.platform_store_domain || null,
              storefrontLocalDomain: nextConfigData?.storefront_local_domain || null,
              defaultStoreProtocol: nextConfigData?.default_store_protocol || null,
            });

            setSavedStoreUrl(nextSavedUrl);
            setStoreLinkSaved(true);
          }
        }
      } catch (caughtError) {
        setError(
          caughtError instanceof Error
            ? caughtError.message
            : "Failed to continue onboarding.",
        );
      } finally {
        setLoading(false);
      }
    };

    void bootstrap();
  }, [currentHost, localEnvironment, paymentState]);

  useEffect(() => {
    const auth = readLandingAuth();
    const domainToCheck = managedStoreDomain;
    const companyId = auth?.user?.company_id;

    if (!auth?.token || !companyId || domainToCheck.length < 4) {
      return;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(async () => {
      setCheckingDomain(true);

      try {
        const response = await fetch(
          `${apiBaseUrl}/backoffice/companies/${companyId}/domain-availability?domain=${encodeURIComponent(domainToCheck)}`,
          {
            method: "GET",
            headers: getAuthHeaders(auth.token),
            signal: controller.signal,
          },
        );

        const payload = await response.json().catch(() => null);

        if (!response.ok || !payload?.status) {
          throw new Error("Unable to check store link right now.");
        }

        setDomainStatus(String(payload?.data?.message || ""));
        setDomainSuggestions(extractSuggestions(payload));
      } catch (caughtError) {
        if ((caughtError as Error)?.name === "AbortError") {
          return;
        }

        setDomainStatus("Unable to check store link right now.");
        setDomainSuggestions([]);
      } finally {
        setCheckingDomain(false);
      }
    }, 350);

    return () => {
      controller.abort();
      window.clearTimeout(timeoutId);
    };
  }, [managedStoreDomain]);

  const isDomainUnavailable =
    canCheckDomain &&
    managedStoreDomain.trim() !== "" &&
    visibleDomainStatus !== "" &&
    visibleDomainStatus !== "Store domain is available.";

  const handleDomainSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!normalizedHandle) {
      setError(
        domainMode === "subdomain"
          ? "Enter a company or store handle first."
          : "Enter a custom domain first.",
      );
      return;
    }

    if (isDomainUnavailable) {
      setError("Please choose an available store link before saving.");
      return;
    }

    setSavingStoreLink(true);
    setError("");
    setWarning("");
    setStoreLinkSaved(false);

    const auth = readLandingAuth();

    if (!auth?.token || !auth?.user?.company_id) {
      setError("Please sign in first.");
      setSavingStoreLink(false);
      return;
    }

    let domainSaved = false;

    try {
      const response = await fetch(
        `${apiBaseUrl}/backoffice/companies/${auth.user.company_id}/info`,
        {
          method: "PUT",
          headers: {
            ...getAuthHeaders(auth.token),
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            domain: managedStoreDomain,
          }),
        },
      );

      const payload = await response.json().catch(() => null);

      if (!response.ok || !payload?.status) {
        setDomainSuggestions(extractSuggestions(payload));
        throw new Error(
          payload?.msg || payload?.message || "Failed to save store link.",
        );
      }

      domainSaved = true;

      if (localEnvironment && !isStaticExport) {
        const syncResponse = await fetch("/api/local-dev/domain-sync", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            domain: payload?.data?.domain || managedStoreDomain,
          }),
        });

        const syncPayload = await syncResponse.json().catch(() => null);

        if (!syncResponse.ok || !syncPayload?.status) {
          setMessage("Store link saved successfully. Redirecting to admin...");
          setWarning(
            syncPayload?.message ||
              "Local subdomain mapping failed. Run Laragon/Next as administrator and try again.",
          );
        }
      }

      setMessage("Store link saved successfully. Redirecting to admin...");
      if (localEnvironment && isStaticExport) {
        setWarning(
          "Static export mode e local subdomain auto-sync available na. Domain save hoyeche, kintu local hosts/Apache mapping manually korte hobe.",
        );
      }
      const transfer = await requestAdminTransferCode(auth.token);
      const fallbackAdminLoginUrl = buildAdminLoginUrl(String(transfer.transfer_code || ""));
      const adminLoginUrl = HAS_CONFIGURED_LANDING_ADMIN_URL
        ? fallbackAdminLoginUrl
        : transfer.admin_login_url || fallbackAdminLoginUrl;

      window.location.assign(adminLoginUrl);
    } catch (caughtError) {
      setError(
        domainSaved
          ? "Store link saved, but automatic admin login failed. Please open admin and sign in again."
          : caughtError instanceof Error
            ? caughtError.message
            : "Failed to save store link.",
      );
    } finally {
      setSavingStoreLink(false);
    }
  };

  const handleCopyPreviewLink = async () => {
    if (!previewUrl || typeof window === "undefined") {
      return;
    }

    try {
      await navigator.clipboard.writeText(previewUrl);
      setCopyState("done");
      window.setTimeout(() => setCopyState("idle"), 1800);
    } catch {
      setCopyState("error");
      window.setTimeout(() => setCopyState("idle"), 2200);
    }
  };

  if (loading) {
    return (
      <section className="info-card payment-result-card">
        <h2>Preparing store setup...</h2>
        <p>Checking template selection and loading the correct setup step.</p>
      </section>
    );
  }

  return (
    <>
      {launchingSite ? (
        <div className="site-launch-overlay">
          <div className="site-launch-card">
            <div className="site-launch-spinner" />
            <p className="eyebrow">Launching Store</p>
            <h2>Your site is getting ready</h2>
            <p>
              We saved your template and store link. Your storefront will open in a
              new tab now.
            </p>
            {launchUrl ? <span>{launchUrl}</span> : null}
          </div>
        </div>
      ) : null}      <section className="auth-card auth-card-wide">
        <div className="domain-single-card">
          <div className="domain-single-card-header">
            <div className="auth-copy">
              <p className="eyebrow">Store Link</p>
              <h1>Reserve your instant store URL</h1>
              <p>
                Your payment and template selection are already saved. This final step
                {domainMode === "subdomain"
                  ? " creates a platform-managed link for your storefront without customer DNS setup."
                  : " connects the customer-facing domain or subdomain for this storefront."}
              </p>
            </div>

            {showDomainTabs ? (
              <div className="domain-tab-list" role="tablist" aria-label="Domain setup mode">
                <button
                  type="button"
                  role="tab"
                  aria-selected={domainMode === "subdomain"}
                  className={domainMode === "subdomain" ? "domain-tab-button active" : "domain-tab-button"}
                  onClick={() => setActiveDomainTab("subdomain")}
                >
                  Subdomain Setup
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={domainMode === "custom"}
                  className={domainMode === "custom" ? "domain-tab-button active" : "domain-tab-button"}
                  onClick={() => setActiveDomainTab("custom")}
                >
                  Custom Domain Setup
                </button>
              </div>
            ) : null}
          </div>

          {message || warning || error ? (
            <div className="domain-feedback-stack">
              {message ? <p className="auth-success">{message}</p> : null}
              {warning ? <p className="auth-warning">{warning}</p> : null}
              {error ? <p className="auth-error domain-inline-error">{error}</p> : null}
            </div>
          ) : null}

          {storeLinkSaved ? (
            <div className="domain-setup-success">
              <div className="domain-setup-success-copy">
                <p className="eyebrow">Store Ready</p>
                <h2>Storefront link saved and setup is complete</h2>
                <p>
                  Your storefront is ready. This setup step is now locked, and you can
                  reopen the saved storefront link anytime from here.
                </p>
              </div>

              <div className="domain-preview-panel domain-preview-panel-success">
                <div className="domain-preview-row">
                  <span className="domain-preview-label">Live Store URL</span>
                  <strong className="domain-preview-value">
                    {savedStoreUrl || previewUrl || `${resolvedProtocol}://your-store-link`}
                  </strong>
                </div>
                <div className="domain-preview-actions">
                  <button
                    type="button"
                    className="domain-preview-action secondary-link"
                    onClick={() => void handleCopyPreviewLink()}
                    disabled={!savedStoreUrl}
                  >
                    {copyState === "done"
                      ? "Copied"
                      : copyState === "error"
                        ? "Copy failed"
                        : "Copy link"}
                  </button>
                  <a
                    href={savedStoreUrl || "#"}
                    target="_blank"
                    rel="noreferrer"
                    className={`domain-preview-action primary-link${savedStoreUrl ? "" : " is-disabled"}`}
                    aria-disabled={!savedStoreUrl}
                    onClick={(event) => {
                      if (!savedStoreUrl) {
                        event.preventDefault();
                      }
                    }}
                  >
                    Open storefront
                  </a>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleDomainSubmit} className="auth-form domain-setup-form">
              <div className="auth-field domain-input-field">
                <div className="domain-input-header">
                  <div className="domain-input-heading">
                    <label htmlFor="domain">
                      {domainMode === "subdomain" ? "Store Handle" : "Custom Domain"}
                    </label>
                    <p>
                      {domainMode === "subdomain"
                        ? "Pick the part customers will remember first."
                        : "Enter the full address customers should open."}
                    </p>
                  </div>
                  <span className="domain-input-badge">
                    {localEnvironment ? "Local Preview" : "Live Storefront"}
                  </span>
                </div>

                <p className="auth-muted domain-input-help">{helperText}</p>

                <div className="domain-input-wrap">
                  <span className="domain-input-prefix">{resolvedProtocol}://</span>
                  <div className="domain-input-control">
                    <input
                      id="domain"
                      type="text"
                      value={storeHandle}
                      onChange={(event) => {
                        setStoreHandle(event.target.value);
                        setDomainStatus("");
                        setDomainSuggestions([]);
                      }}
                      placeholder={
                        domainMode === "subdomain"
                          ? companyName && (autoGenerateStoreLinks || companyNameAsSubdomain)
                            ? slugifyStoreHandle(companyName)
                            : "cartbd"
                          : "store.example.com"
                      }
                    />
                    {domainMode === "subdomain" && managedStoreSuffix ? (
                      <span className="domain-input-suffix">.{managedStoreSuffix}</span>
                    ) : null}
                  </div>
                  <div className="domain-input-meta">
                    {visibleCheckingDomain ? (
                      <span className="domain-meta-chip">Checking</span>
                    ) : visibleDomainStatus ? (
                      <span className={`domain-meta-chip ${availabilityTone}`}>
                        {availabilityTone === "success" ? "Available" : "Needs change"}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="domain-preview-panel">
                  <div className="domain-preview-row">
                    <span className="domain-preview-label">Final Store URL</span>
                    <strong className="domain-preview-value">
                      {previewUrl || `${resolvedProtocol}://your-store-link`}
                    </strong>
                  </div>
                  <div className="domain-preview-actions">
                    <button
                      type="button"
                      className="domain-preview-action secondary-link"
                      onClick={() => void handleCopyPreviewLink()}
                      disabled={!previewUrl}
                    >
                      {copyState === "done"
                        ? "Copied"
                        : copyState === "error"
                          ? "Copy failed"
                          : "Copy link"}
                    </button>
                    <a
                      href={previewUrl || "#"}
                      target="_blank"
                      rel="noreferrer"
                      className={`domain-preview-action secondary-link${previewUrl ? "" : " is-disabled"}`}
                      aria-disabled={!previewUrl}
                      onClick={(event) => {
                        if (!previewUrl) {
                          event.preventDefault();
                        }
                      }}
                    >
                      Open link
                    </a>
                  </div>
                  {visibleCheckingDomain ? (
                    <p className="auth-muted">Checking availability...</p>
                  ) : visibleDomainStatus ? (
                    <p className={`domain-status-note ${availabilityTone}`}>{visibleDomainStatus}</p>
                  ) : (
                    <p className="auth-muted">
                      {domainMode === "subdomain"
                        ? "Customers will be able to open this link right after setup."
                        : "This address will be saved for the storefront launch step."}
                    </p>
                  )}
                </div>

                {visibleDomainSuggestions.length > 0 ? (
                  <div className="auth-inline-suggestions domain-suggestions">
                    <p className="auth-muted">Suggested alternatives</p>
                    <div className="auth-inline-suggestion-list">
                      {visibleDomainSuggestions.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          className="secondary-link auth-inline-suggestion"
                          onClick={() => {
                            setStoreHandle(
                              domainMode === "subdomain"
                                ? extractStoreHandleFromDomain(suggestion, platformRootDomain) ||
                                    suggestion.split(".")[0] ||
                                    suggestion
                                : suggestion,
                            );
                            setDomainStatus("");
                            setDomainSuggestions([]);
                          }}
                        >
                          {buildManagedStoreUrl(suggestion, currentHost, storeConfig)}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="domain-setup-actions">
                <button
                  type="submit"
                  disabled={savingStoreLink || visibleCheckingDomain || isDomainUnavailable}
                  className="primary-link auth-submit domain-submit"
                >
                  {savingStoreLink ? "Saving..." : "Save Store Link"}
                </button>

                <div className="hero-actions domain-nav-actions">
                  <Link href="/themes" className="secondary-link">
                    Back To Store
                  </Link>
                  <Link href="/#pricing" className="secondary-link">
                    Back To Pricing
                  </Link>
                </div>
              </div>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
