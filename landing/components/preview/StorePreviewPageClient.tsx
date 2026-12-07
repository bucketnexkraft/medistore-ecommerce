"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { useSearchParams } from "next/navigation";
import { useAuthModal } from "../auth/AuthModalProvider";
import {
  LANDING_AUTH_CHANGED_EVENT,
  clearLandingAuth,
  getAuthHeaders,
  persistLandingStoreSelection,
  readLandingAuth,
  readValidLandingAuth,
} from "../../shared/lib/auth";
import { toStaticHref } from "../../shared/lib/static-export";
import { withPaymentScopeHeaders } from "../../shared/lib/api-client";
import { getLandingCopy } from "../../shared/lib/landing-copy";
import { useLandingLanguage } from "../../shared/lib/use-landing-language";
import { appendPreviewCurrency } from "../../shared/lib/preview-currency";

function resolveEcommerceBaseUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_ECOMMERCE_APP_URL;

  if (configuredUrl) {
    return configuredUrl;
  }

  if (typeof window === "undefined") {
    return "http://127.0.0.1:3000";
  }

  const hostname = window.location.hostname;
  if (hostname === "localhost" || hostname === "127.0.0.1") {
    return `${window.location.protocol}//${hostname}:3000`;
  }

  return window.location.origin;
}

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api/v1";

function isFreeTemplate(value?: string | null) {
  return ["FREE", "free"].includes(String(value || "").trim());
}

export default function StorePreviewPageClient() {
  const searchParams = useSearchParams();
  const { openAuthModal } = useAuthModal();
  const copy = getLandingCopy(useLandingLanguage());
  const numericTemplateId = searchParams.get("templateId") || "";
  const encryptedTemplateId = searchParams.get("template_id") || "";
  const mode = String(searchParams.get("mode") || searchParams.get("is_demo") || "").toLowerCase();
  const isDemo = Boolean(encryptedTemplateId) && ["demo", "true", "1"].includes(mode);
  const templateId = isDemo ? encryptedTemplateId : numericTemplateId;
  const templateNameParam = searchParams.get("templateName") || "";
  const templateDescriptionParam = searchParams.get("templateDescription") || "";
  const previewCurrency = searchParams.get("preview_currency") || "";
  const categoryName = searchParams.get("categoryName") || "";
  const categoryId = Number(searchParams.get("categoryId") || 0) || null;
  const [loadedIframeUrl, setLoadedIframeUrl] = useState("");
  const [resolvedTemplateId, setResolvedTemplateId] = useState<number | null>(
    numericTemplateId ? Number(numericTemplateId) || null : null,
  );
  const [resolvedTemplateName, setResolvedTemplateName] = useState("");
  const [resolvedTemplateDescription, setResolvedTemplateDescription] = useState("");
  const [templateType, setTemplateType] = useState("");
  const [purchaseLoading, setPurchaseLoading] = useState(false);
  const [purchaseError, setPurchaseError] = useState("");
  const [theme, setTheme] = useState({
    primaryColor: "#5b21f3",
    secondaryColor: "#f4f0ff",
    fontFamily: "Satoshi",
  });
  const [pendingPurchase, setPendingPurchase] = useState<{
    templateId: number;
    templateName: string;
    templateDescription: string;
    categoryId: number | null;
    categoryName: string;
    templateType: string;
    href: string;
  } | null>(null);
  const ecommerceBaseUrl = resolveEcommerceBaseUrl();
  const effectiveTemplateId = isDemo ? resolvedTemplateId : Number(numericTemplateId) || null;
  const templateName = templateNameParam
    || resolvedTemplateName
    || (isDemo ? "Template preview" : `Template #${templateId || "Preview"}`);
  const templateDescription = templateDescriptionParam || resolvedTemplateDescription;

  useEffect(() => {
    if (!templateId) return;

    let active = true;
    const previewUrl = isDemo
      ? `${apiBaseUrl}/storefront/ecommerce-setup/public-preview-token?template_id=${encodeURIComponent(templateId)}`
      : `${apiBaseUrl}/storefront/ecommerce-setup/public-preview/${templateId}`;

    const resetTimer = window.setTimeout(() => {
      setLoadedIframeUrl("");
      setResolvedTemplateId(isDemo ? null : Number(numericTemplateId) || null);
      setResolvedTemplateName("");
      setResolvedTemplateDescription("");
      setTemplateType("");
    }, 0);

    fetch(previewUrl, {
      cache: "no-store",
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((payload) => {
        const template = payload?.data?.template;
        if (!active || !template) return;

        setResolvedTemplateId(Number(template.id) || null);
        setResolvedTemplateName(String(template.template_name || ""));
        setResolvedTemplateDescription(String(template.short_description || ""));
        setTemplateType(String(template.template_type || ""));

        setTheme({
          primaryColor: /^#[0-9a-f]{6}$/i.test(String(template.primary_color || ""))
            ? String(template.primary_color)
            : "#5b21f3",
          secondaryColor: /^#[0-9a-f]{6}$/i.test(String(template.secondary_color || ""))
            ? String(template.secondary_color)
            : "#f4f0ff",
          fontFamily: String(template.font_family || "Satoshi"),
        });
      })
      .catch(() => undefined);

    return () => {
      active = false;
      window.clearTimeout(resetTimer);
    };
  }, [isDemo, numericTemplateId, templateId]);

  const iframeUrl = useMemo(() => {
    if (!templateId) {
      return "";
    }

    if (isDemo) {
      const params = new URLSearchParams({
        template_id: encryptedTemplateId,
        is_demo: "true",
      });

      if (previewCurrency) {
        params.set("preview_currency", previewCurrency);
      }

      return `${ecommerceBaseUrl.replace(/\/+$/, "")}/?${params.toString()}`;
    }

    return appendPreviewCurrency(
      `${ecommerceBaseUrl.replace(/\/+$/, "")}/template-preview/${numericTemplateId}`,
      previewCurrency,
    );
  }, [ecommerceBaseUrl, encryptedTemplateId, isDemo, numericTemplateId, previewCurrency, templateId]);

  const buyHref = useMemo(() => {
    const params = new URLSearchParams();

    if (effectiveTemplateId) params.set("templateId", String(effectiveTemplateId));
    if (templateName) params.set("templateName", templateName);
    if (templateDescription) params.set("templateDescription", templateDescription);
    if (categoryId) params.set("categoryId", String(categoryId));
    if (categoryName) params.set("categoryName", categoryName);

    return toStaticHref(`/template-checkout?${params.toString()}`);
  }, [categoryId, categoryName, effectiveTemplateId, templateDescription, templateName]);

  const startTemplatePurchase = async (purchase: typeof pendingPurchase) => {
    if (!purchase) {
      return;
    }

    const validSession = await readValidLandingAuth();
    const token = validSession?.token;

    if (!token) {
      setPendingPurchase(purchase);
      openAuthModal("signin");
      return;
    }

    if (isFreeTemplate(purchase.templateType)) {
      window.location.assign(
        toStaticHref(validSession.has_active_plan ? "/template-selection?afterPayment=1" : "/pricing"),
      );
      return;
    }

    if (!validSession.has_active_plan) {
      window.location.assign(toStaticHref("/pricing"));
      return;
    }

    setPurchaseLoading(true);
    setPurchaseError("");

    try {
      const checkoutResponse = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api/v1"}/templates/checkout/${purchase.templateId}`, {
        headers: getAuthHeaders(token),
        cache: "no-store",
      });
      const checkoutPayload = await checkoutResponse.json().catch(() => null);

      if (checkoutResponse.status === 401 || checkoutResponse.status === 403) {
        clearLandingAuth();
        setPendingPurchase(purchase);
        openAuthModal("signin");
        return;
      }

      if (!checkoutResponse.ok || !checkoutPayload?.status) {
        throw new Error(
          String(checkoutPayload?.message || "Failed to prepare template payment."),
        );
      }

      const checkoutData = checkoutPayload.data;
      const shouldRedirectDirectly =
        Boolean(checkoutData?.gateway_flow?.auto_redirect) ||
        Number(checkoutData?.amounts?.subtotal || 0) <= 0;

      if (!shouldRedirectDirectly) {
        window.location.assign(purchase.href);
        return;
      }

      const formData = new FormData();
      formData.append("template_id", String(purchase.templateId));
      formData.append("payment_fields", JSON.stringify({}));

      if (purchase.categoryId) {
        formData.append("category_id", String(purchase.categoryId));
      }

      const purchaseResponse = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api/v1"}/templates/purchase`, {
        method: "POST",
        headers: withPaymentScopeHeaders(getAuthHeaders(token), "plan_purchase"),
        body: formData,
      });
      const purchasePayload = await purchaseResponse.json().catch(() => null);

      if (purchaseResponse.status === 401 || purchaseResponse.status === 403) {
        clearLandingAuth();
        setPendingPurchase(purchase);
        openAuthModal("signin");
        return;
      }

      if (!purchaseResponse.ok || !purchasePayload?.status) {
        throw new Error(
          String(purchasePayload?.message || "Failed to start template payment."),
        );
      }

      const payment = purchasePayload?.data?.payment || null;

      if (purchasePayload?.data?.access_granted || payment?.type === "completed") {
        window.location.assign("/domain?plan_payment=success");
        return;
      }

      if (payment?.type === "redirect" && payment.redirect_url) {
        window.location.assign(String(payment.redirect_url));
        return;
      }

      if (payment?.type === "pending") {
        window.location.assign("/plans/payment-success");
        return;
      }

      if (purchasePayload?.data?.needs_gateway_selection) {
        window.location.assign(purchase.href);
        return;
      }

      throw new Error(String(payment?.message || purchasePayload?.message || "Payment flow could not continue."));
    } catch (error) {
      setPurchaseError(error instanceof Error ? error.message : "Failed to start template purchase.");
    } finally {
      setPurchaseLoading(false);
    }
  };

  useEffect(() => {
    if (!pendingPurchase) {
      return;
    }

    const continueAfterAuth = () => {
      if (readLandingAuth()?.token) {
        const nextPurchase = pendingPurchase;
        setPendingPurchase(null);
        void startTemplatePurchase(nextPurchase);
      }
    };

    window.addEventListener(LANDING_AUTH_CHANGED_EVENT, continueAfterAuth);

    return () => {
      window.removeEventListener(LANDING_AUTH_CHANGED_EVENT, continueAfterAuth);
    };
  }, [pendingPurchase]);

  if (!templateId) {
    return (
      <main className="min-h-screen bg-[#0b0b0c] px-6 pt-28 text-white">
        <section className="mx-auto max-w-3xl rounded-[24px] border border-white/10 bg-white/5 px-6 py-10">
          <h1 className="text-2xl font-semibold">{copy.templates.previewNotSelected}</h1>
          <p className="mt-2 text-sm text-white/70">
            {copy.templates.noTemplatesDescription}
          </p>
        </section>
      </main>
    );
  }

  const previewStyle = {
    fontFamily: `'${theme.fontFamily.replace(/'/g, "")}', sans-serif`,
    "--preview-primary": theme.primaryColor,
    "--preview-secondary": theme.secondaryColor,
  } as CSSProperties;

  return (
    <main className="min-h-screen bg-[#0b0b0c] text-white" style={previewStyle}>
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#5b21f3]">
        <div className="mx-auto flex max-w-none items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-white/70">
              {copy.templates.previewLabel}
            </p>
            <h1 className="truncate text-[18px] font-semibold leading-tight text-white sm:text-[22px]">
              {templateName}
            </h1>
            {templateDescription ? (
              <p className="mt-1 max-w-3xl truncate text-sm text-white/75">
                {templateDescription}
              </p>
            ) : null}
          </div>

          <div className="flex items-center gap-3">
            <Link
              href={toStaticHref("/themes")}
              className="hidden rounded-full border border-white/20 px-4 py-2 text-sm font-medium text-white/90 transition hover:bg-white/10 sm:inline-flex"
            >
              {copy.templates.backToThemes}
            </Link>

            <button
              type="button"
              onClick={(event) => {
                event.preventDefault();
                persistLandingStoreSelection({
                  categoryId,
                  templateId: effectiveTemplateId,
                  categoryName: categoryName || null,
                  templateName: templateName || null,
                  templateDescription: templateDescription || null,
                });

                void startTemplatePurchase({
                  templateId: effectiveTemplateId || 0,
                  templateName,
                  templateDescription,
                  categoryId,
                  categoryName,
                  templateType,
                  href: buyHref,
                });
              }}
              disabled={purchaseLoading || !effectiveTemplateId}
              aria-busy={purchaseLoading}
              className="inline-flex h-11 items-center justify-center rounded-full bg-white px-5 text-[14px] font-semibold text-[#2f17b6] shadow-[0_14px_30px_rgba(0,0,0,0.18)] transition hover:bg-[#f4f0ff]"
            >
              {purchaseLoading
                ? copy.templates.redirecting
                : isFreeTemplate(templateType)
                  ? copy.store.useTheme
                  : copy.templates.chooseTemplate}
            </button>
          </div>
        </div>
      </header>

      {purchaseError ? (
        <div className="border-b border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-100">
          {purchaseError}
        </div>
      ) : null}

      <div className="relative h-[calc(100vh-100px)] w-full overflow-hidden" style={{ backgroundColor: theme.secondaryColor }}>
        {loadedIframeUrl !== iframeUrl ? (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#111114]">
            <div className="w-full max-w-6xl px-6">
              <div className="rounded-[24px] border border-white/10 bg-white/5 p-6 shadow-[0_30px_80px_rgba(0,0,0,0.25)]">
                <div className="mb-6 flex items-center justify-between gap-4">
                  <div className="h-4 w-32 rounded-full bg-white/15" />
                  <div className="h-4 w-48 rounded-full bg-white/15" />
                </div>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <div key={index} className="space-y-3">
                      <div className="aspect-[4/5] rounded-[14px] bg-white/10" />
                      <div className="h-4 w-3/5 rounded-full bg-white/15" />
                      <div className="h-3 w-full rounded-full bg-white/10" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : null}

        <iframe
          title={`Storefront preview ${templateId}`}
          src={iframeUrl}
          className="h-full w-full border-0 bg-white transition-opacity duration-300"
          onLoad={() => setLoadedIframeUrl(iframeUrl)}
          style={{ opacity: 1 }}
        />
      </div>
    </main>
  );
}
