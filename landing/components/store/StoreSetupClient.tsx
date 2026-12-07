"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  buildLandingAuthSession,
  clearLandingAuth,
  clearLandingStoreSelection,
  getAuthHeaders,
  persistLandingAuth,
  persistLandingStoreSelection,
  readLandingAuth,
  readLandingStoreSelection,
} from "../../shared/lib/auth";
import { withPaymentScopeHeaders } from "../../shared/lib/api-client";
import { toStaticHref } from "../../shared/lib/static-export";
import { resolveLandingReferralCode } from "../../shared/lib/landing-referral";
import {
  getLandingLanguageFromDocument,
  LANDING_LANGUAGE_EVENT,
} from "../../shared/lib/landing-language";
import { getLandingCopy } from "../../shared/lib/landing-copy";
import { formatLandingCurrencyAmount, useLandingCurrency } from "../../shared/lib/landing-currency";
import { appendPreviewCurrency } from "../../shared/lib/preview-currency";

type Category = {
  id: number;
  name: string;
};

type TemplateCategory = {
  id?: number;
  name?: string;
};

type Template = {
  id: number;
  template_name: string;
  template_type?: string | null;
  price?: string | number | null;
  plan_ids?: number[];
  short_description?: string | null;
  image_url?: string | null;
  demo_preview_url?: string | null;
  categories?: TemplateCategory[];
  tags?: string[];
  pages_count?: number;
  sections_count?: number;
  actions_count?: number;
};

type Plan = {
  id: number;
  name?: string | null;
  is_default?: boolean | null;
  is_free?: string | null;
  plan_type?: string | null;
  features?: string[] | null;
};

type Gateway = {
  id: string;
  name?: string | null;
  gateway_type?: string | null;
};

type StoreSetupClientProps = {
  categories: Category[];
  templates: Template[];
  initialCategoryId: number | null;
  initialTemplateId: number | null;
  initialAfterPayment?: boolean;
};

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api/v1";

function matchesCategory(template: Template, categoryId: number | null) {
  if (!categoryId) {
    return true;
  }

  const taggedIds = Array.isArray(template.categories)
    ? template.categories
        .map((item) => Number(item?.id || 0))
        .filter((value) => Number.isFinite(value) && value > 0)
    : [];

  if (taggedIds.length === 0) {
    return true;
  }

  return taggedIds.includes(categoryId);
}

function isFreeTemplate(template: Template) {
  return String(template.template_type || "").toUpperCase() === "FREE";
}

function buildSetupRedirectUrl() {
  const setupUrl = "/onboarding/ecommerce-setup?plan_payment=success";
  return `/template-selection?next=${encodeURIComponent(setupUrl)}&afterPayment=1`;
}

function extractErrorMessage(payload: Record<string, unknown> | null, fallback: string) {
  const source = payload?.errors ?? payload?.message ?? payload?.msg;

  if (typeof source === "string") {
    return source;
  }

  if (Array.isArray(source) && source.length > 0) {
    return source.join(" ");
  }

  if (source && typeof source === "object") {
    const values = Object.values(source).flatMap((value) =>
      Array.isArray(value) ? value : typeof value === "string" ? [value] : [],
    );

    if (values.length > 0) {
      return values.join(" ");
    }
  }

  return fallback;
}

function normalizeFeatures(plan: Plan) {
  return Array.isArray(plan.features)
    ? plan.features.map((item) => String(item || "").trim()).filter(Boolean)
    : [];
}

async function fetchDefaultPurchasePlan() {
  const response = await fetch(`${apiBaseUrl}/public/plans`, { cache: "no-store" });
  const payload = await response.json().catch(() => null);

  if (!response.ok || !Array.isArray(payload?.data)) {
    throw new Error("Unable to load the default plan right now.");
  }

  return (
    payload.data.find((plan: Plan) => Boolean(plan?.is_default)) ||
    payload.data[0] ||
    null
  ) as Plan | null;
}

async function fetchSslCommerzGateway() {
  const response = await fetch(`${apiBaseUrl}/public/plans/gateways`, {
    cache: "no-store",
  });
  const payload = await response.json().catch(() => null);

  if (!response.ok || !Array.isArray(payload?.data)) {
    throw new Error("Unable to load the payment gateway right now.");
  }

  return (
    payload.data.find((gateway: Gateway) =>
      String(gateway?.name || "").trim().toLowerCase().includes("sslcommerz"),
    ) || null
  ) as Gateway | null;
}

export function StoreSetupSkeleton() {
  return (
    <main className="post-payment-layout store-loading-screen" aria-busy="true">
      <div className="section-heading">
        <p className="eyebrow">Template</p>
        <h2>Preparing your store templates</h2>
        <p>Loading the templates available for your plan.</p>
      </div>
      <div className="store-template-grid" aria-hidden="true">
        {[1, 2, 3].map((item) => (
          <div className="store-template-skeleton" key={item}>
            <div className="skeleton-block skeleton-media" />
            <div className="skeleton-content">
              <div className="skeleton-block skeleton-title" />
              <div className="skeleton-block skeleton-line" />
              <div className="skeleton-block skeleton-line short" />
              <div className="skeleton-actions">
                <div className="skeleton-block skeleton-button" />
                <div className="skeleton-block skeleton-button" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

export default function StoreSetupClient({
  categories,
  templates,
  initialCategoryId,
  initialTemplateId,
  initialAfterPayment = false,
}: StoreSetupClientProps) {
  const { currency } = useLandingCurrency();
  const [search, setSearch] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(
    initialCategoryId,
  );
  const [selectedTemplateId, setSelectedTemplateId] = useState<number | null>(
    initialTemplateId,
  );
  const [purchaseTemplate, setPurchaseTemplate] = useState<Template | null>(null);
  const [purchaseModalOpen, setPurchaseModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"signin" | "register">("signin");
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState("");
  const [purchaseError, setPurchaseError] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showRegisterPasswordConfirmation, setShowRegisterPasswordConfirmation] =
    useState(false);
  const [companyForm, setCompanyForm] = useState({
    email: "",
    phone: "",
    password: "",
    password_confirmation: "",
  });
  const [submittingPurchase, setSubmittingPurchase] = useState(false);
  const [loadingPurchaseTarget, setLoadingPurchaseTarget] = useState(false);
  const [afterPayment, setAfterPayment] = useState(initialAfterPayment);
  const [afterPaymentResolved, setAfterPaymentResolved] = useState(!initialAfterPayment);
  const [landingAuth, setLandingAuth] = useState<ReturnType<typeof readLandingAuth>>(null);
  const [authResolved, setAuthResolved] = useState(false);
  const [postPaymentTemplates, setPostPaymentTemplates] = useState<Template[]>(templates);
  const [postPaymentLoading, setPostPaymentLoading] = useState(initialAfterPayment);
  const [routeReady] = useState(true);
  const [language, setLanguage] = useState<"en" | "bn">("en");

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const queryAfterPayment = new URLSearchParams(window.location.search).get("afterPayment") === "1";
      const savedSelection = readLandingStoreSelection();

      const resolvedAfterPayment = queryAfterPayment || initialAfterPayment;

      setAfterPayment(resolvedAfterPayment);
      setLandingAuth(readLandingAuth());
      setAuthResolved(true);
      setAfterPaymentResolved(!resolvedAfterPayment);

      if (!queryAfterPayment && savedSelection?.categoryId) {
        setSelectedCategoryId(savedSelection.categoryId);
      }

      if (!queryAfterPayment && savedSelection?.templateId) {
        setSelectedTemplateId(savedSelection.templateId);
      }

      if (resolvedAfterPayment) {
        setSelectedTemplateId(null);
        setPostPaymentTemplates([]);
        setPostPaymentLoading(true);
      }
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    const handleLanguageChange = () => {
      setLanguage(getLandingLanguageFromDocument());
    };

    handleLanguageChange();
    window.addEventListener(LANDING_LANGUAGE_EVENT, handleLanguageChange);

    return () => {
      window.removeEventListener(LANDING_LANGUAGE_EVENT, handleLanguageChange);
    };
  }, []);

  const isBangla = language === "bn";
  const copy = getLandingCopy(language);
  const useThemeLabel =
    copy.store.useTheme ||
    (isBangla
      ? "\u098f\u0987 \u099f\u09c7\u09ae\u09aa\u09cd\u09b2\u09c7\u099f\u099f\u09bf \u09ac\u09cd\u09af\u09ac\u09b9\u09be\u09b0 \u0995\u09b0\u09c1\u09a8"
      : copy.store.cta);

  useEffect(() => {
    if (!afterPayment || !authResolved) {
      return;
    }

    let active = true;

    if (!landingAuth?.token) {
      queueMicrotask(() => {
        if (active) {
          setPostPaymentTemplates([]);
          setPostPaymentLoading(false);
          setAfterPaymentResolved(true);
        }
      });
      return;
    }

    const loadPlanTemplates = async () => {
      let redirectingToDomain = false;

      try {
        const response = await fetch(`${apiBaseUrl}/storefront/ecommerce-setup/post-payment-options`, {
          headers: getAuthHeaders(landingAuth.token),
          cache: "no-store",
        });
        const payload = await response.json().catch(() => null);
        if (active && response.ok && Array.isArray(payload?.data?.templates)) {
          if (payload?.data?.selected_template?.id) {
            redirectingToDomain = true;
            window.location.replace("/domain?plan_payment=success");
            return;
          }
          const pendingTemplateId = Number(readLandingStoreSelection()?.templateId || 0);
          const pendingTemplate = payload.data.templates.find(
            (template: Template) => template.id === pendingTemplateId,
          );
          if (pendingTemplate && isFreeTemplate(pendingTemplate)) {
            void selectTemplateAfterPayment(pendingTemplate);
            return;
          }
          setPostPaymentTemplates(payload.data.templates);
        }
      } catch {
        if (active) {
          setPostPaymentTemplates([]);
        }
      } finally {
        if (active && !redirectingToDomain) {
          setPostPaymentLoading(false);
          setAfterPaymentResolved(true);
        }
      }
    };

    void loadPlanTemplates();

    return () => {
      active = false;
    };
  }, [afterPayment, authResolved, landingAuth?.token]);

  const eligibleTemplates = useMemo(
    () => afterPayment ? postPaymentTemplates : templates,
    [afterPayment, postPaymentTemplates, templates],
  );

  const visibleCategories = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) {
      return categories;
    }

    return categories.filter((category) =>
      String(category.name || "").toLowerCase().includes(keyword),
    );
  }, [categories, search]);

  const filteredTemplates = useMemo(() => {
    if (afterPayment) {
      return eligibleTemplates;
    }

    return eligibleTemplates.filter((template) =>
      matchesCategory(template, selectedCategoryId),
    );
  }, [afterPayment, eligibleTemplates, selectedCategoryId]);

  const selectedCategory =
    categories.find((category) => category.id === selectedCategoryId) || null;

  const selectedTemplate =
    filteredTemplates.find((template) => template.id === selectedTemplateId) || null;

  const purchaseTargetTemplate = purchaseTemplate || selectedTemplate;

  const handleCategorySelect = (categoryId: number) => {
    setSelectedCategoryId(categoryId);

    const nextTemplates = eligibleTemplates.filter((template) =>
      matchesCategory(template, categoryId),
    );

    if (!nextTemplates.some((template) => template.id === selectedTemplateId)) {
      setSelectedTemplateId(null);
    }
  };

  async function selectTemplateAfterPayment(
    template: Template,
    authenticatedSession = readLandingAuth(),
  ) {
    const auth = authenticatedSession;
    if (!auth?.token) {
      setPurchaseTemplate(template);
      setPurchaseModalOpen(true);
      return;
    }

    setLoadingPurchaseTarget(true);
    setPurchaseError("");

    try {
      const templateCategoryId =
        template.categories?.find((category) => Number(category?.id) > 0)?.id ||
        selectedCategoryId;

      if (!templateCategoryId) {
        throw new Error("This template does not have a valid category.");
      }

      const response = await fetch(`${apiBaseUrl}/storefront/ecommerce-setup/apply-template`, {
        method: "POST",
        headers: { ...getAuthHeaders(auth.token), "Content-Type": "application/json" },
        body: JSON.stringify({ template_id: template.id, category_id: templateCategoryId }),
      });
      const payload = await response.json().catch(() => null);
      if (response.status === 401 || response.status === 403) {
        clearLandingAuth();
        setPurchaseModalOpen(true);
        throw new Error("Your session has expired. Please sign in again.");
      }
      if (!response.ok || !payload?.status) {
        throw new Error(payload?.message || "Failed to save the selected theme.");
      }

      persistLandingAuth({
        ...auth,
        selected_e_template_id: template.id,
        needs_ecommerce_setup: false,
        needs_domain_setup: true,
        next_step: "domain",
        next_step_url: "/domain",
      });
      clearLandingStoreSelection();
      window.location.assign("/domain");
    } catch (caughtError) {
      setPurchaseError(caughtError instanceof Error ? caughtError.message : "Failed to save the selected theme.");
    } finally {
      setLoadingPurchaseTarget(false);
    }
  }

  useEffect(() => {
    resolveLandingReferralCode();
  }, []);

  const buildPreviewHref = (template: Template) => {
    if (template.demo_preview_url) {
      return appendPreviewCurrency(template.demo_preview_url, currency.code);
    }

    const params = new URLSearchParams();

    if (selectedCategoryId) {
      params.set("categoryId", String(selectedCategoryId));
    }

    if (selectedCategory?.name) {
      params.set("categoryName", selectedCategory.name);
    }

    params.set("templateName", template.template_name);
    if (template.short_description) {
      params.set("templateDescription", template.short_description);
    }

    params.set("templateId", String(template.id));

    return appendPreviewCurrency(toStaticHref(`/store/preview?${params.toString()}`), currency.code);
  };

  const handlePurchaseFlow = async (template: Template, token: string) => {
    setSubmittingPurchase(true);
    setPurchaseError("");

    try {
      const currentSession = readLandingAuth();
      if (!currentSession?.has_active_plan) {
        window.location.assign(toStaticHref("/pricing"));
        return;
      }

      if (!isFreeTemplate(template)) {
        const templateCategoryId =
          selectedCategoryId || template.categories?.find((category) => Number(category?.id) > 0)?.id || "";
        window.location.assign(toStaticHref(`/template-checkout?templateId=${template.id}&categoryId=${templateCategoryId}`));
        return;
      }

      const [defaultPlan, sslGateway] = await Promise.all([
        fetchDefaultPurchasePlan(),
        fetchSslCommerzGateway(),
      ]);

      if (!defaultPlan) {
        throw new Error("No default plan is configured right now.");
      }

      const requiresGateway =
        String(defaultPlan.is_free || "").toLowerCase() !== "free" &&
        String(defaultPlan.plan_type || "").toLowerCase() !== "commission";

      if (requiresGateway && !sslGateway) {
        throw new Error("SSLCommerz is not available right now.");
      }

      persistLandingStoreSelection({
        categoryId: selectedCategoryId,
        templateId: template.id,
        categoryName: selectedCategory?.name || null,
        templateName: template.template_name || null,
        templateDescription: template.short_description || null,
      });

      const response = await fetch(`${apiBaseUrl}/plans/select`, {
        method: "POST",
        headers: {
          ...withPaymentScopeHeaders(getAuthHeaders(token), "plan_purchase"),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          plan_id: defaultPlan.id,
          gateway_id: sslGateway?.id || undefined,
          payment_fields: {},
          template_ids: isFreeTemplate(template) ? [] : [template.id],
          category_id: selectedCategoryId || null,
        }),
      });

      const payload = await response.json().catch(() => null);

      if (response.status === 401 || response.status === 403) {
        clearLandingAuth();
        setPurchaseModalOpen(true);
        throw new Error("Your session has expired. Please sign in again.");
      }

      if (!response.ok || !payload?.status) {
        throw new Error(
          extractErrorMessage(payload, "Failed to start the purchase flow."),
        );
      }

      const nextSession = readLandingAuth();

      if (nextSession) {
        persistLandingAuth({
          ...nextSession,
          has_active_plan: Boolean(payload?.data?.access_granted),
          needs_plan_selection: !Boolean(payload?.data?.access_granted),
          selected_plan_id: payload?.data?.access_granted ? defaultPlan.id : nextSession.selected_plan_id,
          selected_plan: payload?.data?.access_granted ? defaultPlan : nextSession.selected_plan,
          selected_plan_features: payload?.data?.access_granted
            ? normalizeFeatures(defaultPlan)
            : nextSession.selected_plan_features,
          needs_ecommerce_setup: Boolean(payload?.data?.access_granted),
        });
      }

      if (payload?.data?.access_granted) {
        window.location.assign(buildSetupRedirectUrl());
        return;
      }

      const payment = payload?.data?.payment || null;

      if (payment?.type === "redirect" && payment?.redirect_url) {
        window.location.assign(String(payment.redirect_url));
        return;
      }

      if (payment?.type === "completed") {
        window.location.assign(buildSetupRedirectUrl());
        return;
      }

      if (payment?.type === "pending") {
        window.location.assign("/plans/payment-success");
        return;
      }

      throw new Error(
        payment?.message || payload?.message || "Payment flow could not continue.",
      );
    } catch (caughtError) {
      setPurchaseError(
        caughtError instanceof Error ? caughtError.message : "Failed to start purchase.",
      );
      throw caughtError;
    } finally {
      setSubmittingPurchase(false);
    }
  };

  const handlePurchaseClick = async (template: Template) => {
    if (afterPayment) {
      setSelectedTemplateId(template.id);
      setPurchaseTemplate(template);
      setPurchaseError("");
      setLoadingPurchaseTarget(true);

      try {
        const auth = readLandingAuth();

        if (!auth?.token) {
          setPurchaseModalOpen(true);
          return;
        }

        if (isFreeTemplate(template)) {
          await selectTemplateAfterPayment(template, auth);
        } else {
          await handlePurchaseFlow(template, auth.token);
        }
      } catch {
        // The error is already surfaced beside the action.
      } finally {
        setLoadingPurchaseTarget(false);
      }
      return;
    }

    setSelectedTemplateId(template.id);
    setPurchaseTemplate(template);
    setPurchaseError("");
    setAuthError("");
    persistLandingStoreSelection({
      categoryId: selectedCategoryId,
      templateId: template.id,
      categoryName: selectedCategory?.name || null,
      templateName: template.template_name || null,
      templateDescription: template.short_description || null,
    });

    const auth = readLandingAuth();
    setPurchaseModalOpen(true);

    if (auth?.token) {
      setLoadingPurchaseTarget(true);

      try {
        await handlePurchaseFlow(template, auth.token);
      } catch {
        // The error is already surfaced in the purchase panel.
      } finally {
        setLoadingPurchaseTarget(false);
      }
    }
  };

  const closePurchaseModal = () => {
    if (authSubmitting || submittingPurchase) {
      return;
    }

    setPurchaseModalOpen(false);
    setPurchaseTemplate(null);
    setAuthError("");
    setPurchaseError("");
    setIdentifier("");
    setPassword("");
    setCompanyForm({
      email: "",
      phone: "",
      password: "",
      password_confirmation: "",
    });
    setShowPassword(false);
    setShowRegisterPassword(false);
    setShowRegisterPasswordConfirmation(false);
  };

  const handleRegisterChange = (key: keyof typeof companyForm, value: string) => {
    setCompanyForm((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const buildRegisterPayload = () => {
    return {
      first_name: "Store",
      last_name: "",
      email: companyForm.email.trim(),
      phone: companyForm.phone.trim(),
      password: companyForm.password,
      password_confirmation: companyForm.password_confirmation,
      referral_code: resolveLandingReferralCode(),
    };
  };

  const handleInlineSignIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthSubmitting(true);
    setAuthError("");
    setPurchaseError("");

    try {
      const response = await fetch(`${apiBaseUrl}/login`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
        }),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok || !payload?.status) {
        throw new Error(extractErrorMessage(payload, "Login failed. Please check your credentials."));
      }

      const session = buildLandingAuthSession(payload);
      persistLandingAuth(session);

      if (!purchaseTargetTemplate) {
        return;
      }

      await handlePurchaseFlow(purchaseTargetTemplate, String(session.token || ""));
    } catch (caughtError) {
      setAuthError(caughtError instanceof Error ? caughtError.message : "Login failed.");
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleInlineRegister = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthSubmitting(true);
    setAuthError("");
    setPurchaseError("");

    try {
      const response = await fetch(`${apiBaseUrl}/register-company`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(buildRegisterPayload()),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok || !payload?.status) {
        throw new Error(
          extractErrorMessage(payload, "Registration failed. Please try again."),
        );
      }

      const session = buildLandingAuthSession(payload);
      persistLandingAuth(session);

      if (!purchaseTargetTemplate) {
        return;
      }

      await handlePurchaseFlow(purchaseTargetTemplate, String(session.token || ""));
    } catch (caughtError) {
      setAuthError(
        caughtError instanceof Error ? caughtError.message : "Registration failed.",
      );
    } finally {
      setAuthSubmitting(false);
    }
  };

  useEffect(() => {
    if (templates.length === 0) {
      return;
    }

    persistLandingStoreSelection({
      categoryId: selectedCategoryId,
      templateId: selectedTemplate?.id || null,
      categoryName: selectedCategory?.name || null,
      templateName: selectedTemplate?.template_name || null,
      templateDescription: selectedTemplate?.short_description || null,
    });
  }, [selectedCategory?.name, selectedCategoryId, selectedTemplate?.id, selectedTemplate?.template_name, templates.length]);

  if (afterPayment && !afterPaymentResolved) {
    return <StoreSetupSkeleton />;
  }

  if (!routeReady) {
    return <StoreSetupSkeleton />;
  }

  if (afterPayment && (postPaymentLoading || loadingPurchaseTarget)) {
    return <StoreSetupSkeleton />;
  }

  if ((!afterPayment && templates.length === 0) || (afterPayment && postPaymentTemplates.length === 0)) {
    return (
      <article className="info-card">
        <h2>{copy.store.noTemplates}</h2>
        <p>{copy.store.noTemplatesDescription}</p>
      </article>
    );
  }

  return (
    <>
      <div
        className={afterPayment ? "store-setup-layout post-payment-layout" : "store-setup-layout"}
        style={afterPayment ? { paddingTop: 200, paddingBottom: 128 } : undefined}
      >
        {!afterPayment ? (
          <section className="store-filter-card">
            <div className="store-filter-top">
              <div>
                <p className="eyebrow">Store Setup</p>
                <h1>{copy.store.title}</h1>
                <p className="store-copy">
                {copy.store.subtitle}
                </p>
              </div>

              <div className="store-selection-pill">
                {selectedCategory?.name || "All categories"}
                {selectedTemplate ? ` / ${selectedTemplate.template_name}` : ""}
              </div>
            </div>

            <div className="store-search-row">
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="store-search-input"
                placeholder={copy.store.searchPlaceholder}
              />
            </div>

            <div className="store-category-list">
              {visibleCategories.map((category) => {
                const active = selectedCategoryId === category.id;

                return (
                  <button
                    key={category.id}
                    type="button"
                    className={active ? "store-category-chip active" : "store-category-chip"}
                    onClick={() => handleCategorySelect(category.id)}
                  >
                    {category.name}
                  </button>
                );
              })}
            </div>
          </section>
        ) : null}

        <section className="store-templates-section">
          <div className="section-heading">
            <p className="eyebrow">
              {afterPayment
                ? copy.templates.templateLabel
                : copy.templates.templateLabel}
            </p>
            <h2>
              {afterPayment
                ? copy.store.title
                : `${selectedCategory?.name || copy.common.allCategories} ${copy.templates.templateLabel}`}
            </h2>
            <p>
              {afterPayment
                ? copy.store.subtitle
                : `${filteredTemplates.length} ${copy.templates.templateLabel.toLowerCase()}${filteredTemplates.length === 1 ? "" : "s"} available for the selected category.`}
            </p>
          </div>

          {filteredTemplates.length === 0 ? (
            <article className="info-card">
              <h2>{copy.store.noTemplates}</h2>
              <p>{copy.store.noTemplatesDescription}</p>
            </article>
          ) : (
            <div className="store-template-grid">
              {filteredTemplates.map((template) => {
                const active = selectedTemplate?.id === template.id;
                const freeTemplate = isFreeTemplate(template);
                const templateBadge = freeTemplate
                  ? copy.templates.freeBadge || (isBangla ? String.fromCodePoint(0x09ab, 0x09cd, 0x09b0, 0x09bf) : "Free")
                  : copy.templates.paidBadge || (isBangla ? "\u09aa\u09c7\u0987\u09a1" : "Paid");
                const templateActionLabel = afterPayment && freeTemplate
                  ? useThemeLabel
                  : copy.templates.purchase || (isBangla ? "\u0995\u09bf\u09a8\u09c1\u09a8" : "Purchase");

                return (
                  <article
                    key={template.id}
                    className={active ? "store-template-card active" : "store-template-card"}
                  >
                    <div className="store-template-media">
                      <span className={freeTemplate ? "template-type-badge free" : "template-type-badge paid"}>
                        {templateBadge}
                      </span>
                      {template.image_url ? (
                        <img src={template.image_url} alt={template.template_name} />
                      ) : (
                        <div className="store-template-placeholder">
                          <div>
                            <strong>{template.template_name}</strong>
                            <span>{copy.store.livePreview}</span>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="store-template-body">
                      <div className="store-template-head">
                        <div>
                          <h3>{template.template_name}</h3>
                          {!freeTemplate && Number(template.price || 0) > 0 ? (
                            <p className="store-template-price">
                              {formatLandingCurrencyAmount(Number(template.price), currency)}
                            </p>
                          ) : null}
                          {template.short_description ? (
                            <p className="store-template-description">
                              {template.short_description}
                            </p>
                          ) : null}
                        </div>
                      </div>

                      <p>
                        {template.sections_count || 0} {copy.templates.sections},{" "}
                        {template.actions_count || 0} {copy.templates.actions},{" "}
                        {template.pages_count || 0} {copy.templates.pages}
                      </p>

                      <div className="store-template-actions">
                        <a
                          href={buildPreviewHref(template)}
                          className="secondary-link"
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            persistLandingStoreSelection({
                              categoryId: selectedCategoryId,
                              templateId: template.id,
                              categoryName: selectedCategory?.name || null,
                              templateName: template.template_name || null,
                              templateDescription: template.short_description || null,
                            })
                          }
                        >
                          {copy.store.previewLabel}
                        </a>
                        <button
                          type="button"
                          className="primary-link compact action-button"
                          onClick={() => void handlePurchaseClick(template)}
                          disabled={loadingPurchaseTarget}
                          aria-busy={loadingPurchaseTarget}
                        >
                          {loadingPurchaseTarget
                            ? copy.store.selecting || "Setting up your store..."
                            : templateActionLabel}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {purchaseModalOpen ? (
        <div className="purchase-modal-overlay" role="presentation" onClick={closePurchaseModal}>
          <div
            className="purchase-modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="purchase-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="purchase-modal-head">
              <div>
                <p className="eyebrow">Continue Purchase</p>
                <h2 id="purchase-modal-title">
                  {purchaseTargetTemplate?.template_name || "Selected template"}
                </h2>
                <p className="purchase-modal-copy">
                  Sign in or register first. After that we will open SSLCommerz for the
                  default plan automatically.
                </p>
              </div>

              <button
                type="button"
                className="purchase-modal-close"
                onClick={closePurchaseModal}
              >
                Close
              </button>
            </div>

            <div className="checkout-auth-switcher purchase-auth-switcher">
              <button
                type="button"
                className={authMode === "signin" ? "checkout-auth-tab active" : "checkout-auth-tab"}
                onClick={() => {
                  setAuthMode("signin");
                  setAuthError("");
                  setPurchaseError("");
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                className={authMode === "register" ? "checkout-auth-tab active" : "checkout-auth-tab"}
                onClick={() => {
                  setAuthMode("register");
                  setAuthError("");
                  setPurchaseError("");
                }}
              >
                Register
              </button>
            </div>

            <div className="purchase-modal-body">
              {authMode === "signin" ? (
                <form onSubmit={handleInlineSignIn} className="auth-form checkout-auth-form">
                  <div className="auth-grid">
                    <div className="auth-field">
                      <label htmlFor="purchase_identifier">Email or Phone</label>
                      <input
                        id="purchase_identifier"
                        type="text"
                        value={identifier}
                        onChange={(event) => setIdentifier(event.target.value)}
                        placeholder="you@example.com or 01XXXXXXXXX"
                        required
                      />
                    </div>

                    <div className="auth-field">
                      <label htmlFor="purchase_password">Password</label>
                      <div className="auth-password-wrap">
                        <input
                          id="purchase_password"
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={(event) => setPassword(event.target.value)}
                          placeholder="Enter your password"
                          required
                        />
                        <button
                          type="button"
                          className="auth-toggle"
                          onClick={() => setShowPassword((value) => !value)}
                        >
                          {showPassword ? "Hide" : "Show"}
                        </button>
                      </div>
                    </div>
                  </div>

                  {authError ? <p className="auth-error">{authError}</p> : null}
                  {purchaseError ? <p className="auth-error">{purchaseError}</p> : null}

                  <button
                    type="submit"
                    disabled={authSubmitting || submittingPurchase}
                    className="primary-link auth-submit"
                  >
                    {authSubmitting || submittingPurchase ? "Preparing..." : "Sign In And Continue"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleInlineRegister} className="auth-form checkout-auth-form">
                  <div className="auth-grid">
                    <div className="auth-field">
                      <label htmlFor="purchase_email">Email</label>
                      <input
                        id="purchase_email"
                        type="email"
                        value={companyForm.email}
                        onChange={(event) => handleRegisterChange("email", event.target.value)}
                        required
                      />
                    </div>

                    <div className="auth-field">
                      <label htmlFor="purchase_phone">Phone</label>
                      <input
                        id="purchase_phone"
                        type="text"
                        value={companyForm.phone}
                        onChange={(event) => handleRegisterChange("phone", event.target.value)}
                        placeholder="+8801XXXXXXXXX"
                        required
                      />
                    </div>
                  </div>

                  <div className="auth-grid">
                    <div className="auth-field">
                      <label htmlFor="purchase_register_password">Password</label>
                      <div className="auth-password-wrap">
                        <input
                          id="purchase_register_password"
                          type={showRegisterPassword ? "text" : "password"}
                          value={companyForm.password}
                          onChange={(event) => handleRegisterChange("password", event.target.value)}
                          placeholder="At least 6 characters"
                          required
                        />
                        <button
                          type="button"
                          className="auth-toggle"
                          onClick={() => setShowRegisterPassword((value) => !value)}
                        >
                          {showRegisterPassword ? "Hide" : "Show"}
                        </button>
                      </div>
                    </div>

                    <div className="auth-field">
                      <label htmlFor="purchase_register_password_confirmation">
                        Confirm Password
                      </label>
                      <div className="auth-password-wrap">
                        <input
                          id="purchase_register_password_confirmation"
                          type={showRegisterPasswordConfirmation ? "text" : "password"}
                          value={companyForm.password_confirmation}
                          onChange={(event) =>
                            handleRegisterChange("password_confirmation", event.target.value)
                          }
                          placeholder="Re-enter your password"
                          required
                        />
                        <button
                          type="button"
                          className="auth-toggle"
                          onClick={() => setShowRegisterPasswordConfirmation((value) => !value)}
                        >
                          {showRegisterPasswordConfirmation ? "Hide" : "Show"}
                        </button>
                      </div>
                    </div>
                  </div>

                  {authError ? <p className="auth-error">{authError}</p> : null}
                  {purchaseError ? <p className="auth-error">{purchaseError}</p> : null}

                  <button
                    type="submit"
                    disabled={authSubmitting || submittingPurchase}
                    className="primary-link auth-submit"
                  >
                    {authSubmitting || submittingPurchase ? "Preparing..." : "Register And Continue"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
