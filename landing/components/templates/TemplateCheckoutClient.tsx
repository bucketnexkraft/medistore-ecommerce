"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAuthModal } from "../auth/AuthModalProvider";
import {
  LANDING_AUTH_CHANGED_EVENT,
  clearLandingAuth,
  getAuthHeaders,
  persistLandingAuth,
  readLandingAuth,
  readValidLandingAuth,
  readLandingStoreSelection,
} from "../../shared/lib/auth";
import { withPaymentScopeHeaders } from "../../shared/lib/api-client";
import { formatLandingCurrencyAmount, useLandingCurrency } from "../../shared/lib/landing-currency";
import { getLandingCopy } from "../../shared/lib/landing-copy";
import { useLandingLanguage } from "../../shared/lib/use-landing-language";

type GatewayParameter = {
  name?: string;
  label?: string;
  type?: string;
  is_required?: boolean;
};

type Gateway = {
  id: string | number;
  name: string;
  gateway_type?: string | null;
  charge?: string | number | null;
  charge_type?: string | null;
  currency?: {
    code?: string | null;
  } | null;
  parameters?: GatewayParameter[] | null;
};

type CheckoutData = {
  template: {
    id: number;
    template_name: string;
    short_description?: string | null;
    price?: string | number | null;
    image_url?: string | null;
  };
  plan: {
    id: number;
    name: string;
    billing_period?: string | null;
    price?: string | number | null;
    is_free?: string | null;
    features?: string[] | null;
  };
  gateways: Gateway[];
  amounts: {
    plan_amount: number;
    template_amount: number;
    subtotal: number;
  };
  gateway_flow: {
    active_gateway_count: number;
    requires_selection: boolean;
    auto_redirect: boolean;
  };
};

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api/v1";

function formatMoney(value: unknown, currency?: Parameters<typeof formatLandingCurrencyAmount>[1]) {
  if (currency) {
    return formatLandingCurrencyAmount(Number(value || 0), currency);
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
}

function extractError(payload: unknown, fallback: string) {
  const data = payload && typeof payload === "object" ? payload as Record<string, unknown> : null;

  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors.join(" ");
  }

  if (typeof data?.message === "string") {
    return data.message;
  }

  return fallback;
}

export default function TemplateCheckoutClient() {
  const { currency } = useLandingCurrency();
  const copy = getLandingCopy(useLandingLanguage());
  const searchParams = useSearchParams();
  const templateId = Number(searchParams.get("templateId") || 0);
  const { openAuthModal } = useAuthModal();
  const autoSubmittedRef = useRef(false);
  const [sessionToken, setSessionToken] = useState("");
  const [checkoutData, setCheckoutData] = useState<CheckoutData | null>(null);
  const [selectedGatewayId, setSelectedGatewayId] = useState("");
  const [paymentFields, setPaymentFields] = useState<Record<string, string>>({});
  const [paymentFiles, setPaymentFiles] = useState<Record<string, File | null>>({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const syncAfterAuth = async () => {
      const nextSession = await readValidLandingAuth();

      if (!active) {
        return;
      }

      setSessionToken(String(nextSession?.token || ""));

      if (!nextSession) {
        openAuthModal("signin");
      }
    };

    const handleAuthChanged = () => {
      void syncAfterAuth();
    };

    window.addEventListener(LANDING_AUTH_CHANGED_EVENT, handleAuthChanged);

    void syncAfterAuth();

    return () => {
      active = false;
      window.removeEventListener(LANDING_AUTH_CHANGED_EVENT, handleAuthChanged);
    };
  }, [openAuthModal]);

  useEffect(() => {
    if (!sessionToken || !templateId) {
      return;
    }

    let active = true;

    const loadCheckout = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`${apiBaseUrl}/templates/checkout/${templateId}`, {
          headers: getAuthHeaders(sessionToken),
          cache: "no-store",
        });
        const payload = await response.json().catch(() => null);

        if (response.status === 401 || response.status === 403) {
          clearLandingAuth();
          setSessionToken("");
          openAuthModal("signin");
          return;
        }

        if (!response.ok || !payload?.status) {
          throw new Error(extractError(payload, "Failed to load template checkout."));
        }

        if (!active) {
          return;
        }

        const data = payload.data as CheckoutData;
        setCheckoutData(data);
        setSelectedGatewayId(String(data.gateways?.[0]?.id || ""));
      } catch (caughtError) {
        if (active) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Failed to load template checkout.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadCheckout();

    return () => {
      active = false;
    };
  }, [openAuthModal, sessionToken, templateId]);

  const selectedGateway = useMemo(
    () =>
      checkoutData?.gateways.find(
        (gateway) => String(gateway.id) === String(selectedGatewayId),
      ) || null,
    [checkoutData, selectedGatewayId],
  );

  const manualParameters = useMemo(() => {
    if (selectedGateway?.gateway_type !== "manual") {
      return [];
    }

    return Array.isArray(selectedGateway.parameters) ? selectedGateway.parameters : [];
  }, [selectedGateway]);

  const payableTotal = Number(checkoutData?.amounts.subtotal || 0);
  const shouldSkipCheckoutPreview = Boolean(
    checkoutData &&
      (checkoutData.gateway_flow.auto_redirect ||
        Number(checkoutData.amounts.subtotal || 0) <= 0),
  );

  const submitPurchase = async (gatewayId?: string) => {
    if (!sessionToken || !checkoutData) {
      openAuthModal("signin");
      return;
    }

    const validSession = await readValidLandingAuth();

    if (!validSession?.token) {
      setSessionToken("");
      openAuthModal("signin");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const storedSelection = readLandingStoreSelection();
      const formData = new FormData();
      formData.append("template_id", String(checkoutData.template.id));
      formData.append("payment_fields", JSON.stringify(paymentFields));

      const resolvedGatewayId = gatewayId || selectedGatewayId;
      if (resolvedGatewayId) {
        formData.append("gateway_id", String(resolvedGatewayId));
      }

      if (storedSelection?.categoryId) {
        formData.append("category_id", String(storedSelection.categoryId));
      }

      Object.entries(paymentFiles).forEach(([key, file]) => {
        if (file instanceof File) {
          formData.append(`payment_files[${key}]`, file, file.name);
        }
      });

      const response = await fetch(`${apiBaseUrl}/templates/purchase`, {
        method: "POST",
        headers: withPaymentScopeHeaders(getAuthHeaders(validSession.token), "plan_purchase"),
        body: formData,
      });
      const payload = await response.json().catch(() => null);

      if (response.status === 401 || response.status === 403) {
        clearLandingAuth();
        setSessionToken("");
        openAuthModal("signin");
        return;
      }

      if (!response.ok || !payload?.status) {
        throw new Error(extractError(payload, "Failed to start template purchase."));
      }

      if (payload?.data?.needs_gateway_selection) {
        setError("Please select a payment gateway.");
        return;
      }

      const payment = payload?.data?.payment || null;

      if (payload?.data?.access_granted || payment?.type === "completed") {
        const latestSession = readLandingAuth();

        if (latestSession) {
          persistLandingAuth({
            ...latestSession,
            has_active_plan: true,
            needs_plan_selection: false,
            selected_plan_id: checkoutData.plan.id,
            selected_plan: checkoutData.plan,
            selected_plan_features: Array.isArray(checkoutData.plan.features)
              ? checkoutData.plan.features
              : latestSession.selected_plan_features,
            needs_ecommerce_setup: true,
            selected_e_template_id: checkoutData.template.id,
          });
        }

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

      throw new Error(payment?.message || payload?.message || "Payment flow could not continue.");
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Failed to start template purchase.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (!checkoutData || submitting || autoSubmittedRef.current) {
      return;
    }

    if (checkoutData.gateway_flow.auto_redirect || Number(checkoutData.amounts.subtotal || 0) <= 0) {
      const timeoutId = window.setTimeout(() => {
        autoSubmittedRef.current = true;
        void submitPurchase(String(checkoutData.gateways?.[0]?.id || ""));
      }, 0);

      return () => window.clearTimeout(timeoutId);
    }
  }, [checkoutData, submitting]);

  const handleManualSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submitPurchase();
  };

  if (!templateId) {
    return (
      <section className="bg-[#FCFBF7] px-6 pb-24 pt-32 lg:px-8">
        <div className="mx-auto max-w-3xl rounded-3xl border border-[#EADFD5] bg-white p-8">
          <h1 className="text-2xl font-semibold text-black">{copy.templates.previewNotSelected}</h1>
          <p className="mt-2 text-sm text-[#5A5A59]">{copy.templates.noTemplatesDescription}</p>
        </div>
      </section>
    );
  }

  if (loading && !checkoutData) {
    return (
      <section className="bg-[#FCFBF7] px-6 pb-24 pt-32 lg:px-8">
        <div className="mx-auto max-w-xl rounded-[28px] border border-[#EADFD5] bg-white p-8 text-center shadow-[0_20px_70px_rgba(17,24,39,0.06)]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6E26F2]">
            Preparing Payment
          </p>
          <h1 className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-black">
            Checking payment options
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#5A5A59]">
            If one gateway is active, you will go directly to that payment page.
          </p>
        </div>
      </section>
    );
  }

  if (shouldSkipCheckoutPreview) {
    return (
      <section className="bg-[#FCFBF7] px-6 pb-24 pt-32 lg:px-8">
        <div className="mx-auto max-w-xl rounded-[28px] border border-[#EADFD5] bg-white p-8 text-center shadow-[0_20px_70px_rgba(17,24,39,0.06)]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6E26F2]">
            Payment Redirect
          </p>
          <h1 className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-black">
            Taking you to payment
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#5A5A59]">
            One gateway is active, so checkout selection is skipped.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-[#FCFBF7] px-6 pb-24 pt-32 lg:px-8 lg:pb-32">
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1fr_380px]">
        <div className="rounded-[28px] border border-[#EADFD5] bg-white p-6 shadow-[0_20px_70px_rgba(17,24,39,0.06)]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6E26F2]">
            Template Checkout
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-black">
            Review your template purchase
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#5A5A59]">
            Your active plan already includes free templates. This checkout is only for the selected premium template.
            If only one gateway is enabled, we will send you straight to payment.
          </p>

          {!sessionToken ? (
            <div className="mt-6 rounded-2xl border border-[#EADFD5] bg-[#FCFBF7] p-5 text-sm text-[#4B5563]">
              Please sign in or register to continue. The login modal is open.
            </div>
          ) : null}

          {loading ? (
            <div className="mt-8 rounded-2xl border border-[#EADFD5] bg-[#FCFBF7] p-6 text-sm text-[#4B5563]">
              Loading checkout details...
            </div>
          ) : null}

          {error ? (
            <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          {checkoutData ? (
            <form onSubmit={handleManualSubmit} className="mt-8 space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#EADFD5] p-5">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9CA3AF]">
                    Template
                  </span>
                  <h2 className="mt-2 text-xl font-semibold tracking-[-0.03em] text-black">
                    {checkoutData.template.template_name}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-[#5A5A59]">
                    {checkoutData.template.short_description || "Selected storefront design."}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#EADFD5] p-5">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9CA3AF]">
                    Active Plan
                  </span>
                  <h2 className="mt-2 text-xl font-semibold tracking-[-0.03em] text-black">
                    {checkoutData.plan.name}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-[#5A5A59]">
                    Already active. No plan attachment or extra plan charge is included.
                  </p>
                </div>
              </div>

              {!checkoutData.gateway_flow.auto_redirect &&
              Number(checkoutData.amounts.subtotal || 0) > 0 ? (
                <div>
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-semibold tracking-[-0.03em] text-black">
                        Payment gateway
                      </h2>
                      <p className="mt-1 text-sm text-[#5A5A59]">
                        Choose how you want to pay for this template.
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {checkoutData.gateways.map((gateway) => {
                      const isActive = String(gateway.id) === String(selectedGatewayId);

                      return (
                        <button
                          key={gateway.id}
                          type="button"
                          onClick={() => setSelectedGatewayId(String(gateway.id))}
                          className={`rounded-2xl border p-4 text-left transition ${
                            isActive
                              ? "border-[#6E26F2] bg-[#F7F2FF]"
                              : "border-[#EADFD5] bg-white hover:border-[#B68FFF]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <strong className="text-sm text-black">{gateway.name}</strong>
                            <span className="rounded-full border border-[#EADFD5] bg-white px-3 py-1 text-[10px] uppercase tracking-[0.16em] text-[#6B7280]">
                              {gateway.gateway_type === "manual" ? copy.templates.manual : copy.templates.auto}
                            </span>
                          </div>
                          <p className="mt-2 text-xs text-[#6B7280]">
                            No extra gateway charge on template purchase.
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {selectedGateway?.gateway_type === "manual" ? (
                <div className="rounded-2xl border border-[#EADFD5] bg-[#FCFBF7] p-5">
                  <h2 className="text-lg font-semibold tracking-[-0.03em] text-black">
                    Manual payment details
                  </h2>
                  <p className="mt-1 text-sm text-[#5A5A59]">
                    Add the required payment information for admin review.
                  </p>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {manualParameters.length === 0 ? (
                      <p className="text-sm text-[#6B7280]">{copy.templates.noExtraFields}</p>
                    ) : (
                      manualParameters.map((parameter, index) => {
                        const fieldName = parameter.name || `field_${index}`;
                        const label = parameter.label || fieldName;

                        if (parameter.type === "file") {
                          return (
                            <label key={fieldName} className="text-sm font-medium text-black">
                              {label}
                              <input
                                type="file"
                                className="mt-2 block w-full rounded-xl border border-[#EADFD5] bg-white px-4 py-3 text-sm"
                                onChange={(event) =>
                                  setPaymentFiles((current) => ({
                                    ...current,
                                    [fieldName]: event.target.files?.[0] || null,
                                  }))
                                }
                              />
                            </label>
                          );
                        }

                        return (
                          <label key={fieldName} className="text-sm font-medium text-black">
                            {label}
                            <input
                              type="text"
                              value={paymentFields[fieldName] || ""}
                              className="mt-2 block w-full rounded-xl border border-[#EADFD5] bg-white px-4 py-3 text-sm outline-none focus:border-[#6E26F2]"
                              onChange={(event) =>
                                setPaymentFields((current) => ({
                                  ...current,
                                  [fieldName]: event.target.value,
                                }))
                              }
                            />
                          </label>
                        );
                      })
                    )}
                  </div>
                </div>
              ) : null}

              <button
                type="submit"
                disabled={submitting || !sessionToken || !checkoutData.gateways.length}
                className="rounded-full bg-[#6E26F2] px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(84,35,231,0.22)] transition hover:bg-[#5D1FE0] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? copy.templates.processing : copy.templates.continuePayment}
              </button>
            </form>
          ) : null}
        </div>

        <aside className="h-fit rounded-[28px] border border-[#EADFD5] bg-white p-6 shadow-[0_20px_70px_rgba(17,24,39,0.06)]">
          <h2 className="text-xl font-semibold tracking-[-0.03em] text-black">
            Payment summary
          </h2>

          <div className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between gap-4 border-b border-[#F0E7DE] pb-3">
              <span className="text-[#5A5A59]">{copy.templates.templatePrice}</span>
              <strong>{formatMoney(checkoutData?.amounts.template_amount || 0, currency)}</strong>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#F0E7DE] pb-3">
              <span className="text-[#5A5A59]">{copy.templates.planPrice}</span>
              <strong>{formatMoney(checkoutData?.amounts.plan_amount || 0, currency)}</strong>
            </div>
            <div className="flex items-center justify-between gap-4 pt-2">
              <span className="text-base font-semibold text-black">{copy.templates.total}</span>
              <strong className="text-2xl tracking-[-0.04em] text-[#6E26F2]">
                {formatMoney(payableTotal, currency)}
              </strong>
            </div>
          </div>

          {checkoutData?.gateway_flow.auto_redirect ? (
            <div className="mt-5 rounded-2xl border border-[#EADFD5] bg-[#FCFBF7] p-4 text-xs leading-5 text-[#5A5A59]">
              One payment gateway is enabled. Redirecting you to payment...
            </div>
          ) : null}
        </aside>
      </div>
    </section>
  );
}
