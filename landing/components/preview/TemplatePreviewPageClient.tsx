"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getLandingCopy } from "../../shared/lib/landing-copy";
import { useLandingLanguage } from "../../shared/lib/use-landing-language";
import { appendPreviewCurrency } from "../../shared/lib/preview-currency";

type PreviewPayload = {
  template?: {
    id?: number;
    template_name?: string;
    short_description?: string | null;
    image_url?: string;
  } | null;
};

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api/v1";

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

export default function TemplatePreviewPageClient() {
  const searchParams = useSearchParams();
  const copy = getLandingCopy(useLandingLanguage());
  const templateId = searchParams.get("templateId") || "";
  const previewCurrency = searchParams.get("preview_currency") || "";
  const [preview, setPreview] = useState<PreviewPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [loadedIframeUrl, setLoadedIframeUrl] = useState("");
  const ecommerceBaseUrl = resolveEcommerceBaseUrl();

  const iframeUrl = useMemo(() => {
    if (!templateId) {
      return "";
    }

    return appendPreviewCurrency(
      `${ecommerceBaseUrl.replace(/\/+$/, "")}/template-preview/${templateId}`,
      previewCurrency,
    );
  }, [ecommerceBaseUrl, previewCurrency, templateId]);

  useEffect(() => {
    if (!templateId) {
      return;
    }

    let active = true;
    const loadPreview = async () => {
      setLoading(true);
      setNotFound(false);
      setPreview(null);

      try {
        const response = await fetch(
          `${apiBaseUrl}/storefront/ecommerce-setup/public-preview/${templateId}`,
        );

        if (!response.ok) {
          throw new Error("not_found");
        }

        const result = await response.json();

        if (!active) {
          return;
        }

        setPreview(result?.data || null);
      } catch {
        if (!active) {
          return;
        }

        setPreview(null);
        setNotFound(true);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadPreview();

    return () => {
      active = false;
    };
  }, [templateId]);

  if (!templateId) {
    return (
      <main className="store-preview-shell">
        <section className="preview-empty-state">
          <h1>{copy.templates.previewNotSelected}</h1>
          <p>{copy.templates.noTemplatesDescription}</p>
        </section>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="store-preview-shell">
        <section className="preview-empty-state">
          <h1>{copy.templates.previewLoading}</h1>
          <p>{copy.templates.loadingSubtitle}</p>
        </section>
      </main>
    );
  }

  if (notFound || !preview) {
    return (
      <main className="store-preview-shell">
        <section className="preview-empty-state">
          <h1>{copy.templates.previewNotFound}</h1>
          <p>{copy.templates.noTemplatesDescription}</p>
        </section>
      </main>
    );
  }

  return (
    <main className="preview-browser-shell">
      <header className="preview-browser-topbar">
        <div className="preview-browser-branding">
          <Link href="/themes" className="preview-browser-back">
            {copy.templates.backToThemes}
          </Link>
          <div>
            <p>{copy.templates.previewLabel}</p>
            <h1>{String(preview?.template?.template_name || `Template #${templateId}`)}</h1>
            {preview?.template?.short_description ? (
              <p className="mt-2 text-sm text-slate-600">
                {preview.template.short_description}
              </p>
            ) : null}
          </div>
        </div>
      </header>

      <div className="preview-browser-frame relative">
        {loadedIframeUrl !== iframeUrl ? (
          <div className="pointer-events-none absolute inset-0 z-10 flex flex-col bg-[#FCFBF7]">
            <div className="border-b border-[#E5E0D8] bg-white px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="h-9 w-24 rounded-full bg-[#E7E1D8]" />
                <div className="h-4 w-36 rounded-full bg-[#E7E1D8]" />
              </div>
            </div>
            <div className="flex flex-1 items-center justify-center">
              <div className="grid w-full max-w-5xl gap-6 px-6">
                <div className="h-8 w-56 rounded-full bg-[#E7E1D8]" />
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <div key={index} className="space-y-3">
                      <div className="aspect-[4/5] rounded-[8px] bg-[#EFEAE3]" />
                      <div className="h-4 w-3/5 rounded-full bg-[#E7E1D8]" />
                      <div className="h-3 w-full rounded-full bg-[#E7E1D8]" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : null}
        <iframe
          title={`Template preview ${templateId}`}
          src={iframeUrl}
          className="preview-browser-iframe"
          onLoad={() => setLoadedIframeUrl(iframeUrl)}
        />
      </div>
    </main>
  );
}
