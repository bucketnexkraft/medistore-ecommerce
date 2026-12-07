"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  buildLandingAuthSession,
  clearLandingAuth,
  clearLandingStoreSelection,
  consumeFreshLandingStoreSelection,
  hasFreshLandingStoreSelection,
  getAuthHeaders,
  persistLandingAuth,
  readLandingAuth,
  readValidLandingAuth,
  readLandingStoreSelection,
} from "../../shared/lib/auth";
import { withPaymentScopeHeaders } from "../../shared/lib/api-client";
import { toStaticHref } from "../../shared/lib/static-export";
import { resolveLandingReferralCode } from "../../shared/lib/landing-referral";
import { getLandingLanguageFromDocument } from "../../shared/lib/landing-language";
import { useLandingLanguage } from "../../shared/lib/use-landing-language";
import { formatLandingCurrencyAmount, useLandingCurrency, type LandingCurrency } from "../../shared/lib/landing-currency";
import { appendPreviewCurrency } from "../../shared/lib/preview-currency";

type Plan = {
  id: number;
  name: string;
  description?: string | null;
  is_free?: string | null;
  plan_type?: string | null;
  price?: string | number | null;
  discount_amount?: string | number | null;
  discount_type?: string | null;
  billing_period?: string | null;
  inventory_item_limit?: number | null;
  monthly_pos_transaction_limit?: number | null;
  warehouse_limit?: number | null;
  user_limit?: number | null;
  trial_period?: number | null;
  commission_rate?: string | number | null;
  commission_type?: string | null;
  effective_features?: string[] | null;
  features?: string[] | null;
};

type GatewayParameter = {
  name?: string;
  label?: string;
  type?: string;
  is_required?: boolean;
};

type Gateway = {
  id: string;
  name: string;
  gateway_type?: string | null;
  charge?: string | number | null;
  charge_type?: string | null;
  currency?: {
    code?: string | null;
  } | null;
  parameters?: GatewayParameter[] | null;
};

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api/v1";

const banglaCheckoutLabels = {
  changePlan: "\u09aa\u09cd\u09b2\u09cd\u09af\u09be\u09a8 \u09aa\u09b0\u09bf\u09ac\u09b0\u09cd\u09a4\u09a8",
  addPremiumTemplate: "\u09aa\u09cd\u09b0\u09bf\u09ae\u09bf\u09af\u09bc\u09be\u09ae \u099f\u09c7\u09ae\u09cd\u09aa\u09b2\u09c7\u099f \u09af\u09cb\u0997 \u0995\u09b0\u09c1\u09a8",
  changeTemplates: "\u099f\u09c7\u09ae\u09cd\u09aa\u09b2\u09c7\u099f \u09aa\u09b0\u09bf\u09ac\u09b0\u09cd\u09a4\u09a8 \u0995\u09b0\u09c1\u09a8",
  remove: "\u09b8\u09b0\u09be\u09a8",
  close: "\u09ac\u09a8\u09cd\u09a7 \u0995\u09b0\u09c1\u09a8",
  preview: "\u09aa\u09cd\u09b0\u09bf\u09ad\u09bf\u0989",
  loading: "\u099f\u09c7\u09ae\u09cd\u09aa\u09b2\u09c7\u099f \u09b2\u09cb\u09a1 \u09b9\u099a\u09cd\u099b\u09c7...",
  noTemplates: "\u0995\u09cb\u09a8\u0993 \u09aa\u09cd\u09b0\u09bf\u09ae\u09bf\u09af\u09bc\u09be\u09ae \u099f\u09c7\u09ae\u09cd\u09aa\u09b2\u09c7\u099f \u09aa\u09be\u0993\u09af\u09bc\u09be \u09af\u09be\u09af\u09a8\u09bf\u0964",
  selected: "\u09a8\u09bf\u09b0\u09cd\u09ac\u09be\u099a\u09bf\u09a4",
  loadMore: "\u0986\u09b0\u0993 \u09b2\u09cb\u09a1 \u0995\u09b0\u09c1\u09a8",
  done: "\u09b8\u09ae\u09cd\u09aa\u09a8\u09cd\u09a8",
  openingPayment: "\u09aa\u09c7\u09ae\u09c7\u09a8\u09cd\u099f \u09b6\u09c1\u09b0\u09c1 \u09b9\u099a\u09cd\u099b\u09c7...",
  continuePayment: "\u09aa\u09c7\u09ae\u09c7\u09a8\u09cd\u099f\u09c7 \u098f\u0997\u09bf\u09af\u09bc\u09c7 \u09af\u09be\u09a8",
  activatePlan: "\u09aa\u09cd\u09b2\u09cd\u09af\u09be\u09a8 \u099a\u09be\u09b2\u09c1 \u0995\u09b0\u09c1\u09a8",
  signInContinue: "\u099a\u09be\u09b2\u09bf\u09af\u09bc\u09c7 \u09af\u09c7\u09a4\u09c7 \u09b8\u09be\u0987\u09a8 \u0987\u09a8 \u0995\u09b0\u09c1\u09a8",
  activating: "\u099a\u09be\u09b2\u09c1 \u0995\u09b0\u09be \u09b9\u099a\u09cd\u099b\u09c7...",
} as const;

const checkoutLabels = {
  en: {
    changePlan: "Change plan",
    addPremiumTemplate: "Add premium template",
    changeTemplates: "Change templates",
    remove: "Remove",
    close: "Close",
    preview: "Preview",
    loading: "Loading templates...",
    noTemplates: "No premium templates found.",
    selected: "selected",
    loadMore: "Load more",
    done: "Done",
    openingPayment: "Opening payment...",
    continuePayment: "Continue to payment",
    activatePlan: "Activate plan",
    signInContinue: "Sign in to continue",
    activating: "Activating...",
  },
  /* bn: {
    changePlan: "প্ল্যান পরিবর্তন",
    addPremiumTemplate: "\u09aa\u09cd\u09b0\u09bf\u09ae\u09bf\u09af\u09bc\u09be\u09ae \u099f\u09c7\u09ae\u09aa\u09cd\u09b2\u09c7\u099f \u09af\u09cb\u0997 \u0995\u09b0\u09c1\u09a8",
    changeTemplates: "\u099f\u09c7\u09ae\u09aa\u09cd\u09b2\u09c7\u099f \u09aa\u09b0\u09bf\u09ac\u09b0\u09cd\u09a4\u09a8 \u0995\u09b0\u09c1\u09a8",
    remove: "\u09b8\u09b0\u09be\u09a8",
    close: "\u09ac\u09a8\u09cd\u09a7 \u0995\u09b0\u09c1\u09a8",
    preview: "\u09aa\u09cd\u09b0\u09bf\u09ad\u09bf\u0989",
    loading: "\u099f\u09c7\u09ae\u09cd\u09aa\u09b2\u09c7\u099f \u09b2\u09cb\u09a1 \u09b9\u099a\u09cd\u099b\u09c7...",
    noTemplates: "\u0995\u09cb\u09a8\u0993 \u09aa\u09cd\u09b0\u09bf\09ae\u09bf\09af\u09bc\u09be\u09ae \u099f\u09c7\u09ae\u09cd\u09aa\u09b2\u09c7\u099f \u09aa\u09be\u0993\u09af\u09bc\u09be \u09af\u09be\u09af\u09a8\u09bf\u0964",
    selected: "\u09a8\u09bf\u09b0\u09cd\u09ac\u09be\u099a\u09bf\u09a4",
    loadMore: "\u0986\u09b0\u0993 \u09b2\u09cb\u09a1 \u0995\u09b0\u09c1\u09a8",
    done: "\u09b8\u09ae\u09cd\u09aa\u09a8\u09cd\u09a8",
    openingPayment: "\u09aa\u09c7\u09ae\u09c7\u09a8\u09cd\u099f \u09b6\u09c1\09b0\u09c1 \u09b9\u099a\u09cd\u099b\u09c7...",
    continuePayment: "\u09aa\u09c7\u09ae\u09c7\u09a8\u09cd\u099f\u09c7 \u098f\u0997\u09bf\u09af\09bc\u09c7 \u09af\u09be\u09a8",
    activatePlan: "\u09aa\u09cd\u09b2\u09cd\u09af\u09be\u09a8 \u099a\u09be\u09b2\u09c1 \u0995\u09b0\u09c1\u09a8",
    signInContinue: "\u099a\u09be\u09b2\u09bf\u09af\09bc\u09c7 \u09af\u09c7\u09a4\u09c7 \u09b8\u09be\u0987\u09a8 \u0987\u09a8 \u0995\u09b0\u09c1\u09a8",
    activating: "\u099a\u09be\u09b2\u09c1 \u0995\u09b0\u09be \u09b9\u099a\09cd\u099b\u09c7...",
  }, */
  bn: banglaCheckoutLabels, /*
    changePlan: "প্ল্যান পরিবর্তন",
    addPremiumTemplate: "প্রিমিয়াম টেমপ্লেট যোগ করুন",
    changeTemplates: "টেমপ্লেট পরিবর্তন করুন",
    remove: "সরান",
    close: "বন্ধ করুন",
    preview: "প্রিভিউ",
    loading: "টেমপ্লেট লোড হচ্ছে...",
    noTemplates: "কোনো প্রিমিয়াম টেমপ্লেট পাওয়া যায়নি।",
    selected: "নির্বাচিত",
    loadMore: "আরও লোড করুন",
    done: "সম্পন্ন",
    openingPayment: "পেমেন্ট শুরু হচ্ছে...",
    continuePayment: "পেমেন্টে এগিয়ে যান",
    activatePlan: "প্ল্যান চালু করুন",
    signInContinue: "চালিয়ে যেতে সাইন ইন করুন",
    activating: "চালু করা হচ্ছে...",
  }, */
} as const;

type Template = {
  id: number;
  template_name?: string | null;
  template_type?: string | null;
  discounted_price?: string | number | null;
  price?: string | number | null;
  short_description?: string | null;
  image_url?: string | null;
  demo_preview_url?: string | null;
};

function formatPrice(value: Plan["price"], currency?: LandingCurrency) {
  const amount = Number(value || 0);

  if (currency) {
    return formatLandingCurrencyAmount(amount, currency);
  }

  if (getLandingLanguageFromDocument() === "bn") {
    return `৳${new Intl.NumberFormat("en-US", {
      maximumFractionDigits: 2,
    }).format(Number.isFinite(amount) ? amount : 0)}`;
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatCharge(gateway: Gateway, currency: LandingCurrency) {
  const amount = Number(gateway.charge || 0);
  return gateway.charge_type === "percent"
    ? `${amount.toFixed(currency.precision ?? 2)}%`
    : formatLandingCurrencyAmount(amount, currency);
}

function calculatePlanCheckoutAmount(plan: Plan) {
  if (plan.is_free === "free" || plan.plan_type === "commission") {
    return 0;
  }

  const price = Math.max(Number(plan.price || 0), 0);
  const discount = Math.max(Number(plan.discount_amount || 0), 0);
  const discountValue = plan.discount_type === "percent"
    ? price * Math.min(discount, 100) / 100
    : discount;

  return Math.max(price - discountValue, 0);
}

function normalizeFeatures(plan: Plan) {
  return Array.isArray(plan.features)
    ? plan.features.map((item) => String(item || "").trim()).filter(Boolean)
    : [];
}

function getTemplatePreviewHref(template: Template, currencyCode?: string) {
  if (template.demo_preview_url) {
    return appendPreviewCurrency(template.demo_preview_url, currencyCode);
  }

  const params = new URLSearchParams({
    templateId: String(template.id),
  });

  if (template.template_name) {
    params.set("templateName", template.template_name);
  }

  if (template.short_description) {
    params.set("templateDescription", template.short_description);
  }

  return appendPreviewCurrency(toStaticHref(`/store/preview?${params.toString()}`), currencyCode);
}

function normalizeFeatureValue(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function hasPlanFeature(plan: Plan, keywords: string[]) {
  const availableFeatures = (plan.effective_features || plan.features || [])
    .map((feature) => normalizeFeatureValue(String(feature || "")))
    .filter(Boolean);

  return keywords.some((keyword) =>
    availableFeatures.some((feature) => feature.includes(normalizeFeatureValue(keyword))),
  );
}

function getPlanFeatureRows(plan: Plan) {
  const isCommissionPlan = plan.plan_type === "commission";
  const limit = (value?: number | null) => Number(value || 0);
  const customFeatures = (plan.effective_features || plan.features || [])
    .map((feature) => String(feature || "").trim())
    .filter(Boolean)
    .slice(0, 2);
  const rows = [
    { label: `Warehouse limit: ${limit(plan.warehouse_limit)}`, enabled: isCommissionPlan || limit(plan.warehouse_limit) > 0 },
    { label: `Inventory items limit: ${limit(plan.inventory_item_limit)}`, enabled: isCommissionPlan || limit(plan.inventory_item_limit) > 0 },
    { label: `POS transactions: ${limit(plan.monthly_pos_transaction_limit)}`, enabled: isCommissionPlan || limit(plan.monthly_pos_transaction_limit) > 0 },
    { label: `User limit: ${limit(plan.user_limit)}`, enabled: isCommissionPlan || limit(plan.user_limit) > 0 },
    { label: "Domain Setup", enabled: isCommissionPlan || hasPlanFeature(plan, ["domain setup", "domain", "dns"]) },
    { label: "Storefront Builder", enabled: isCommissionPlan || hasPlanFeature(plan, ["storefront builder", "store builder", "homepage builder"]) },
    { label: "Chat Support", enabled: isCommissionPlan || hasPlanFeature(plan, ["chat support", "live chat", "support chat"]) },
    { label: "SEO Marketing", enabled: isCommissionPlan || hasPlanFeature(plan, ["seo marketing", "seo", "search marketing"]) },
    { label: "Delivery Support", enabled: isCommissionPlan || hasPlanFeature(plan, ["delivery support", "delivery", "shipping"]) },
    { label: "SMS Support", enabled: isCommissionPlan || hasPlanFeature(plan, ["sms support", "sms", "text notification"]) },
    { label: "AI Features", enabled: isCommissionPlan || hasPlanFeature(plan, ["ai features", "ai", "copilot", "assistant"]) },
    { label: "Referral System", enabled: isCommissionPlan || hasPlanFeature(plan, ["referral system", "referral", "affiliate"]) },
    { label: "Inventory Copilot", enabled: isCommissionPlan || hasPlanFeature(plan, ["inventory copilot", "inventory assistant", "inventory ai"]) },
    {
      label: isCommissionPlan
        ? `Commission Based: ${Number(plan.commission_rate || 0).toFixed(2)}${plan.commission_type === "percent" ? "%" : ""}`
        : "Commission Based",
      enabled: isCommissionPlan,
    },
  ];

  if (!isCommissionPlan && String(plan.is_free || "").toLowerCase() === "free" && Number(plan.trial_period || 0) > 0) {
    rows.splice(4, 0, { label: `Trial access: ${Number(plan.trial_period)} days`, enabled: true });
  }

  customFeatures.forEach((feature) => {
    rows.push({ label: feature, enabled: hasPlanFeature(plan, [feature]) });
  });

  return rows.slice(0, 14);
}

function extractAuthErrorMessage(payload: Record<string, unknown> | null, fallback: string) {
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

export default function CheckoutClient({
  chosenPlan,
  gateways,
  templates = [],
}: {
  chosenPlan: Plan;
  gateways: Gateway[];
  templates?: Template[];
}) {
  const { currency } = useLandingCurrency();
  const language = useLandingLanguage();
  const labels = checkoutLabels[language];
  const [sessionToken, setSessionToken] = useState("");
  const [selectedGatewayId, setSelectedGatewayId] = useState(gateways[0]?.id || "");
  const [paymentFields, setPaymentFields] = useState<Record<string, string>>({});
  const [paymentFiles, setPaymentFiles] = useState<Record<string, File | null>>({});
  const [selectedTemplateIds, setSelectedTemplateIds] = useState<number[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [templateResults, setTemplateResults] = useState<Template[]>(templates);
  const [selectedTemplateDetails, setSelectedTemplateDetails] = useState<Template[]>([]);
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [templateSearch, setTemplateSearch] = useState("");
  const [templatePage, setTemplatePage] = useState(1);
  const [templateHasMore, setTemplateHasMore] = useState(false);
  const [templateLoading, setTemplateLoading] = useState(false);
  const [storedSelectionResolving, setStoredSelectionResolving] = useState(false);
  const [authStepOpen, setAuthStepOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"signin" | "register">("signin");
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showRegisterPasswordConfirmation, setShowRegisterPasswordConfirmation] = useState(false);
  const [companyForm, setCompanyForm] = useState({
    email: "",
    phone: "",
    password: "",
    password_confirmation: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const session = readLandingAuth();
      const hasFreshSelection = hasFreshLandingStoreSelection();
      const selection = hasFreshSelection ? readLandingStoreSelection() : null;

      if (!hasFreshSelection) {
        clearLandingStoreSelection();
      }

      const purchasedTemplateId = Number(session?.selected_e_template_id || 0);
      setTemplateResults(
        templates.filter((template) =>
          Number(template.id) !== purchasedTemplateId,
        ),
      );

      setSessionToken(String(session?.token || ""));

      setSelectedCategoryId(selection?.categoryId || null);

      consumeFreshLandingStoreSelection();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [templates]);

  useEffect(() => {
    if (!hasFreshLandingStoreSelection()) {
      return;
    }

    const selection = readLandingStoreSelection();
    const pendingTemplateId = Number(selection?.templateId || 0);

    if (!pendingTemplateId) {
      return;
    }

    const existingTemplate = templates.find((template) => Number(template.id) === pendingTemplateId);
    let active = true;
    const resolvingTimer = existingTemplate
      ? null
      : window.setTimeout(() => {
          if (active) {
            setStoredSelectionResolving(true);
          }
        }, 0);
    const templateRequest = existingTemplate
      ? Promise.resolve([existingTemplate])
      : fetch(
          `${apiBaseUrl}/storefront/ecommerce-setup/public-options`,
          { cache: "no-store" },
        )
          .then((response) => response.json().catch(() => null))
          .then((payload) =>
            Array.isArray(payload?.data?.templates)
              ? payload.data.templates.filter((template: Template) => Number(template.id) === pendingTemplateId)
              : [],
          );

    templateRequest
      .then((items: Template[]) => {
        const item = items[0];
        const purchasedTemplateId = Number(readLandingAuth()?.selected_e_template_id || 0);

        if (!active) {
          return;
        }

        if (!item) {
          clearLandingStoreSelection();
          setSelectedTemplateIds([]);
          setSelectedTemplateDetails([]);
          return;
        }

        if (String(item.template_type || "").toUpperCase() === "FREE") {
          setSelectedTemplateIds((current) =>
            current.includes(Number(item.id)) ? current : [...current, Number(item.id)],
          );
          setSelectedTemplateDetails((current) =>
            current.some((template) => Number(template.id) === Number(item.id))
              ? current
              : [...current, item],
          );
          return;
        }

        if (
          Number(item.id) === purchasedTemplateId
        ) {
          clearLandingStoreSelection();
          return;
        }

        setSelectedTemplateIds([Number(item.id)]);
        setSelectedTemplateDetails(items);
        setTemplateResults((current) => [
          ...items,
          ...current.filter((item) => !items.some((selected: Template) => selected.id === item.id)),
        ]);
      })
      .catch(() => undefined);

    templateRequest.finally(() => {
      if (active) {
        setStoredSelectionResolving(false);
      }
    }).catch(() => undefined);

    return () => {
      active = false;
      if (resolvingTimer !== null) {
        window.clearTimeout(resolvingTimer);
      }
    };
  }, [templates]);

  useEffect(() => {
    if (!templateModalOpen) {
      return;
    }

    let active = true;
    const timeoutId = window.setTimeout(async () => {
      setTemplateLoading(true);

      try {
        const params = new URLSearchParams({
          page: String(templatePage),
          perPage: "20",
        });
        const purchasedTemplateId = Number(readLandingAuth()?.selected_e_template_id || 0);
        if (purchasedTemplateId) {
          params.set("exclude_template_id", String(purchasedTemplateId));
        }
        if (templateSearch.trim()) {
          params.set("search", templateSearch.trim());
        }

        const response = await fetch(
          `${apiBaseUrl}/storefront/ecommerce-setup/public-premium-templates?${params.toString()}`,
          {
            cache: "no-store",
            headers: getAuthHeaders(readLandingAuth()?.token),
          },
        );
        const payload = await response.json().catch(() => null);
        const items: Template[] = Array.isArray(payload?.data) ? payload.data : [];
        const availableItems = items.filter((item) =>
          Number(item.id) !== purchasedTemplateId,
        );

        if (!active) {
          return;
        }

        setTemplateResults((current) =>
          templatePage === 1
            ? availableItems
            : [...current, ...availableItems.filter((item) => !current.some((existing) => existing.id === item.id))],
        );
        setTemplateHasMore(
          Number(payload?.meta?.current_page || templatePage) <
            Number(payload?.meta?.last_page || templatePage),
        );
      } catch {
        if (active) {
          setTemplateResults([]);
          setTemplateHasMore(false);
        }
      } finally {
        if (active) {
          setTemplateLoading(false);
        }
      }
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timeoutId);
    };
  }, [templateModalOpen, templatePage, templateSearch]);

  useEffect(() => {
    resolveLandingReferralCode();
  }, []);

  const selectedGateway = useMemo(
    () => gateways.find((gateway) => String(gateway.id) === String(selectedGatewayId)) || null,
    [gateways, selectedGatewayId],
  );

  const manualParams = useMemo(() => {
    if (!selectedGateway || selectedGateway.gateway_type !== "manual") {
      return [];
    }

    return Array.isArray(selectedGateway.parameters) ? selectedGateway.parameters : [];
  }, [selectedGateway]);

  const features = useMemo(() => normalizeFeatures(chosenPlan), [chosenPlan]);
  const planFeatureRows = useMemo(
    () => getPlanFeatureRows(chosenPlan),
    [chosenPlan],
  );
  const selectedTemplateTotal = useMemo(
    () => selectedTemplateDetails.reduce(
      (total, template) => total + Number(template.discounted_price ?? template.price ?? 0),
      0,
    ),
    [selectedTemplateDetails],
  );
  const isFreePlanSelected = String(chosenPlan.is_free || "").toUpperCase() === "FREE";
  const planCheckoutAmount = useMemo(
    () => calculatePlanCheckoutAmount(chosenPlan),
    [chosenPlan],
  );
  const checkoutSubtotal = planCheckoutAmount + selectedTemplateTotal;
  const requiresPaymentGateway = checkoutSubtotal > 0;
  const gatewayCharge = useMemo(() => {
    if (!selectedGateway || !requiresPaymentGateway) {
      return 0;
    }

    const charge = Math.max(Number(selectedGateway.charge || 0), 0);

    return selectedGateway.charge_type === "percent"
      ? checkoutSubtotal * charge / 100
      : charge;
  }, [checkoutSubtotal, requiresPaymentGateway, selectedGateway]);
  const checkoutTotal = checkoutSubtotal + gatewayCharge;

  const buildSetupRedirectUrl = (templateIds: number[]) => {
    return templateIds.length > 0
      ? "/domain?plan_payment=success"
      : "/template-selection?afterPayment=1&plan_payment=success";
  };

  const handleSubmit = async () => {
    if (!sessionToken) {
      setAuthStepOpen(true);
      setAuthMode("signin");
      return;
    }

    const validSession = await readValidLandingAuth();

    if (!validSession?.token) {
      setSessionToken("");
      setAuthMode("signin");
      return;
    }

    if (requiresPaymentGateway && !selectedGatewayId) {
      setError("Please select a payment gateway.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const storedSelection = hasFreshLandingStoreSelection()
        ? readLandingStoreSelection()
        : null;
      const checkoutTemplateIds = selectedTemplateIds;
      const setupTemplateIds = checkoutTemplateIds;
      const checkoutCategoryId = selectedCategoryId || storedSelection?.categoryId || null;
      const formData = new FormData();
      formData.append("plan_id", String(chosenPlan.id));
      if (selectedGatewayId && requiresPaymentGateway) {
        formData.append("gateway_id", String(selectedGatewayId));
      }
      formData.append(
        "post_payment_redirect",
        setupTemplateIds.length > 0
          ? "/domain?plan_payment=success"
          : "/template-selection?afterPayment=1&plan_payment=success",
      );
      formData.append("payment_fields", JSON.stringify(paymentFields || {}));

      setupTemplateIds.forEach((templateId) => formData.append("template_ids[]", String(templateId)));
      if (checkoutCategoryId) {
        formData.append("category_id", String(checkoutCategoryId));
      }

      Object.entries(paymentFiles).forEach(([key, file]) => {
        if (file instanceof File) {
          formData.append(`payment_files[${key}]`, file, file.name);
        }
      });

      const response = await fetch(`${apiBaseUrl}/plans/select`, {
        method: "POST",
        headers: withPaymentScopeHeaders(getAuthHeaders(validSession.token), "plan_purchase"),
        body: formData,
      });

      const payload = await response.json().catch(() => null);

      if (response.status === 401 || response.status === 403) {
        clearLandingAuth();
        setSessionToken("");
        setAuthMode("signin");
        throw new Error("Your session has expired. Please sign in again.");
      }

      if (!response.ok || !payload?.status) {
        const errors = payload?.errors;
        if (Array.isArray(errors) && errors.length > 0) {
          throw new Error(errors.join(" "));
        }

        throw new Error(payload?.message || "Failed to submit plan purchase.");
      }

      const latestSession = readLandingAuth();

      if (latestSession) {
        persistLandingAuth({
          ...latestSession,
          has_active_plan: Boolean(payload?.data?.access_granted),
          needs_plan_selection: !Boolean(payload?.data?.access_granted),
          selected_plan_id: payload?.data?.access_granted
            ? chosenPlan.id
            : latestSession.selected_plan_id,
          selected_plan: payload?.data?.access_granted
            ? chosenPlan
            : latestSession.selected_plan,
          selected_plan_features: payload?.data?.access_granted
            ? features
            : latestSession.selected_plan_features,
          needs_ecommerce_setup: Boolean(payload?.data?.access_granted),
        });
      }

      const payment = payload?.data?.payment || null;

      if (payload?.data?.access_granted) {
        window.location.assign(buildSetupRedirectUrl(setupTemplateIds));
        return;
      }

      if (payment?.type === "redirect" && payment?.redirect_url) {
        window.location.assign(String(payment.redirect_url));
        return;
      }

      if (payment?.type === "pending") {
        window.location.assign("/plans/payment-success");
        return;
      }

      setError(payment?.message || payload?.message || "Payment flow could not continue.");
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Failed to submit payment.");
    } finally {
      setSubmitting(false);
    }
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
        throw new Error(
          extractAuthErrorMessage(payload, "Login failed. Please check your credentials."),
        );
      }

      const session = buildLandingAuthSession(payload);
      persistLandingAuth(session);
      setSessionToken(String(session.token || ""));
      setAuthError("");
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
          extractAuthErrorMessage(payload, "Registration failed. Please try again."),
        );
      }

      const session = buildLandingAuthSession(payload);
      persistLandingAuth(session);
      setSessionToken(String(session.token || ""));
      setAuthError("");
    } catch (caughtError) {
      setAuthError(
        caughtError instanceof Error ? caughtError.message : "Registration failed.",
      );
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = () => {
    clearLandingAuth();
    setSessionToken("");
  };

  const removeSelectedTemplate = (templateId: number) => {
    setSelectedTemplateIds((current) => current.filter((id) => id !== templateId));
    setSelectedTemplateDetails((current) => current.filter((template) => template.id !== templateId));
    if (readLandingStoreSelection()?.templateId === templateId) {
      clearLandingStoreSelection();
    }
  };

  return (
    <>
      <section className="checkout-layout">
      <div className="checkout-main">
        <article className="checkout-card checkout-plan-overview">
          <div className="checkout-plan-main">
            <div className="section-heading compact">
              <div className="checkout-plan-title-row">
                <div>
                  <p className="eyebrow">Your plan</p>
                  <h2>{chosenPlan.name}</h2>
                </div>
                <strong className="checkout-base-price">
                  {isFreePlanSelected ? "Free" : formatPrice(planCheckoutAmount, currency)}
                </strong>
              </div>
              <div className="checkout-plan-subtitle-row">
                <p>Billed {chosenPlan.billing_period || "monthly"}. Cancel anytime.</p>
                <a
                  href={toStaticHref("/pricing")}
                  className="checkout-change-plan"
                >
                  {labels.changePlan} <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>

            <div className="checkout-template-options checkout-template-addon">
              <div className="checkout-addon-heading">
                <div>
                  <p className="checkout-addon-kicker">Optional add-on</p>
                  <strong className="checkout-option-title">Premium templates</strong>
                  <p className="checkout-option-copy">Free templates are already included with your plan. Add a premium template when needed.</p>
                </div>
                <div className="checkout-addon-actions">
                  <strong className="checkout-addon-price">
                    {selectedTemplateDetails.length > 0
                      ? `+${formatPrice(selectedTemplateTotal, currency)}/mo`
                      : "Optional"}
                  </strong>
                  <button
                    type="button"
                    className="checkout-premium-template-action"
                    onClick={() => {
                      setTemplateModalOpen(true);
                      setTemplatePage(1);
                    }}
                  >
                    {selectedTemplateDetails.length > 0 ? labels.changeTemplates : labels.addPremiumTemplate}
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
              {selectedTemplateDetails.length > 0 ? (
                <div className="checkout-selected-templates">
                  {selectedTemplateDetails.map((template) => (
                    <div className="checkout-selected-template" key={template.id}>
                      <span>{template.template_name || `Template #${template.id}`}</span>
                      <div className="checkout-selected-template-actions">
                        <strong>{formatPrice(template.discounted_price ?? template.price, currency)}</strong>
                        <button
                          type="button"
                          className="checkout-selected-template-remove"
                          aria-label={`Remove ${template.template_name || `template ${template.id}`}`}
                          onClick={() => removeSelectedTemplate(template.id)}
                        >
                          {labels.remove}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="checkout-feature-list">
              {planFeatureRows.map((feature) => (
                <div
                  key={feature.label}
                  className={feature.enabled ? "is-enabled" : "is-disabled"}
                >
                  <span className="checkout-feature-icon" aria-hidden="true">
                    {feature.enabled ? "✓" : "×"}
                  </span>
                  <span>{feature.label}</span>
                </div>
              ))}
            </div>
          </div>

        </article>

        {!sessionToken && authStepOpen ? (
        <article className="checkout-card checkout-auth-card">
          <div className="section-heading compact">
            <p className="eyebrow">Account</p>
            <h2>{sessionToken ? "Account connected" : "Sign in to continue"}</h2>
            <p>
              {sessionToken
                ? "Your company is signed in. Review payment method and complete the purchase."
                : "Use a clean inline sign in or company registration flow without leaving checkout."}
            </p>
          </div>

          {sessionToken ? (
            <div className="checkout-auth-success">
              <div>
                <span className="checkout-auth-success-label">Authenticated</span>
                <strong>Company session is active</strong>
                <p>You can continue with payment now, or switch to another company account.</p>
              </div>
              <button
                type="button"
                className="secondary-link action-button"
                onClick={handleLogout}
              >
                Use Another Account
              </button>
            </div>
          ) : (
            <div className="checkout-inline-auth-shell">
              <div className="checkout-auth-switcher">
                <button
                  type="button"
                  className={
                    authMode === "signin"
                      ? "checkout-auth-tab active"
                      : "checkout-auth-tab"
                  }
                  onClick={() => {
                    setAuthMode("signin");
                    setAuthError("");
                  }}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  className={
                    authMode === "register"
                      ? "checkout-auth-tab active"
                      : "checkout-auth-tab"
                  }
                  onClick={() => {
                    setAuthMode("register");
                    setAuthError("");
                  }}
                >
                  Register Company
                </button>
              </div>

              <div className="checkout-auth-panel">
                {authMode === "signin" ? (
                  <form onSubmit={handleInlineSignIn} className="auth-form checkout-auth-form">
                    <div className="checkout-auth-panel-head">
                      <h3>Sign in to your company</h3>
                      <p>Use your existing company email or phone to continue.</p>
                    </div>

                    <div className="auth-grid">
                      <div className="auth-field">
                        <label htmlFor="checkout_identifier">Email or Phone</label>
                        <input
                          id="checkout_identifier"
                          type="text"
                          value={identifier}
                          onChange={(event) => setIdentifier(event.target.value)}
                          placeholder="you@example.com or 01XXXXXXXXX"
                          required
                        />
                      </div>

                      <div className="auth-field">
                        <label htmlFor="checkout_password">Password</label>
                        <div className="auth-password-wrap">
                          <input
                            id="checkout_password"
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

                    <button
                      type="submit"
                      disabled={authSubmitting}
                      className="primary-link auth-submit"
                    >
                      {authSubmitting ? "Signing in..." : "Sign In And Continue"}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleInlineRegister} className="auth-form checkout-auth-form">
                    <div className="checkout-auth-panel-head">
                      <h3>Create company account</h3>
                      <p>Create the company here and continue directly into payment.</p>
                    </div>

                    <div className="auth-grid">
                      <div className="auth-field">
                        <label htmlFor="checkout_email">Email</label>
                        <input
                          id="checkout_email"
                          type="email"
                          value={companyForm.email}
                          onChange={(event) =>
                            handleRegisterChange("email", event.target.value)
                          }
                          required
                        />
                      </div>

                      <div className="auth-field">
                        <label htmlFor="checkout_phone">Phone</label>
                        <input
                          id="checkout_phone"
                          type="text"
                          value={companyForm.phone}
                          onChange={(event) =>
                            handleRegisterChange("phone", event.target.value)
                          }
                          placeholder="+8801XXXXXXXXX"
                          required
                        />
                      </div>
                    </div>

                    <div className="auth-grid">
                      <div className="auth-field">
                        <label htmlFor="checkout_register_password">Password</label>
                        <div className="auth-password-wrap">
                          <input
                            id="checkout_register_password"
                            type={showRegisterPassword ? "text" : "password"}
                            value={companyForm.password}
                            onChange={(event) =>
                              handleRegisterChange("password", event.target.value)
                            }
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
                        <label htmlFor="checkout_register_password_confirmation">
                          Confirm Password
                        </label>
                        <div className="auth-password-wrap">
                          <input
                            id="checkout_register_password_confirmation"
                            type={showRegisterPasswordConfirmation ? "text" : "password"}
                            value={companyForm.password_confirmation}
                            onChange={(event) =>
                              handleRegisterChange(
                                "password_confirmation",
                                event.target.value,
                              )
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

                    <button
                      type="submit"
                      disabled={authSubmitting}
                      className="primary-link auth-submit"
                    >
                      {authSubmitting ? "Creating..." : "Create Account And Continue"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}
        </article>
        ) : null}

        {requiresPaymentGateway ? <article className="checkout-card">
          <div className="section-heading compact">
            <p className="eyebrow">Payment</p>
            <h2>Choose payment method</h2>
            <p>Select how you want to pay today.</p>
          </div>

          {gateways.length === 0 ? (
            <div className="empty-inline">No active gateways found right now.</div>
          ) : (
            <div className="gateway-grid select-grid">
              {gateways.map((gateway) => (
                <button
                  key={gateway.id}
                  type="button"
                  className={
                    String(selectedGatewayId) === String(gateway.id)
                      ? "gateway-card gateway-select-card active"
                      : "gateway-card gateway-select-card"
                  }
                  onClick={() => setSelectedGatewayId(gateway.id)}
                >
                  <div className="gateway-head">
                    <h3>{gateway.name}</h3>
                  </div>
                  <p>Charge: {formatCharge(gateway, currency)}</p>
                  <p>Currency: {gateway.currency?.code || "N/A"}</p>
                </button>
              ))}
            </div>
          )}

          {selectedGateway?.gateway_type === "manual" ? (
            <div className="manual-fields">
              <h3>Manual payment details</h3>
              <p>
                Fill the fields required by this gateway so the payment can be reviewed.
              </p>

              <div className="manual-fields-grid">
                {manualParams.length === 0 ? (
                  <div className="empty-inline">No extra fields are required for this gateway.</div>
                ) : (
                  manualParams.map((param, index) => {
                    const fieldName = param?.name || `field_${index}`;
                    const fieldLabel = param?.label || fieldName;
                    const fieldType = param?.type || "text";

                    if (fieldType === "file") {
                      return (
                        <label key={fieldName} className="auth-field">
                          <span>{fieldLabel}</span>
                          <input
                            type="file"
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

                    if (fieldType === "textarea") {
                      return (
                        <label key={fieldName} className="auth-field full-span">
                          <span>{fieldLabel}</span>
                          <textarea
                            rows={4}
                            value={paymentFields[fieldName] || ""}
                            onChange={(event) =>
                              setPaymentFields((current) => ({
                                ...current,
                                [fieldName]: event.target.value,
                              }))
                            }
                          />
                        </label>
                      );
                    }

                    return (
                      <label key={fieldName} className="auth-field">
                        <span>{fieldLabel}</span>
                        <input
                          type="text"
                          value={paymentFields[fieldName] || ""}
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

          <div className="checkout-simple-submit">
            <div>
              <span className="checkout-selection-label">Total today</span>
              <strong>{checkoutTotal > 0 ? formatPrice(checkoutTotal, currency) : "Free"}</strong>
              <p>
                {gatewayCharge > 0
                  ? `${selectedGateway?.name || "Payment gateway"} fee included: ${formatPrice(gatewayCharge, currency)}.`
                  : "Free templates included. Premium templates are optional."}
              </p>
            </div>

            <div className="checkout-simple-submit-action">
              {error ? <p className="auth-error checkout-error">{error}</p> : null}
              <button
                type="button"
                disabled={submitting || storedSelectionResolving || (requiresPaymentGateway && !selectedGatewayId)}
                className="primary-link action-button"
                onClick={handleSubmit}
              >
                {submitting
                  ? labels.openingPayment
                  : sessionToken
                    ? requiresPaymentGateway
                      ? labels.continuePayment
                      : labels.activatePlan
                    : labels.signInContinue}
              </button>
            </div>
          </div>
        </article> : (
          <article className="checkout-card">
            <div className="checkout-simple-submit">
              <div>
                <span className="checkout-selection-label">Total today</span>
                <strong>Free</strong>
                <p>No payment is required. Activate this plan and continue to the next setup step.</p>
              </div>

              <div className="checkout-simple-submit-action">
                {error ? <p className="auth-error checkout-error">{error}</p> : null}
                <button
                  type="button"
                  disabled={submitting || storedSelectionResolving}
                  className="primary-link action-button"
                  onClick={handleSubmit}
                >
                  {submitting
                    ? labels.activating
                    : sessionToken
                      ? labels.activatePlan
                      : labels.signInContinue}
                </button>
              </div>
            </div>
          </article>
        )}
      </div>
      </section>

    {templateModalOpen ? (
      <div
        className="checkout-template-modal-backdrop"
        role="presentation"
        onClick={() => setTemplateModalOpen(false)}
      >
        <div
          className="checkout-template-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="premium-template-modal-title"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="checkout-template-modal-header">
            <div>
              <span className="checkout-selection-label">{language === "bn" ? "\u0985\u09a4\u09bf\u09b0\u09bf\u0995\u09cd\u09a4 \u09b8\u09c1\u09af\u09cb\u0997" : "Optional add-on"}</span>
              <h2 id="premium-template-modal-title">{language === "bn" ? "প্রিমিয়াম টেমপ্লেট বেছে নিন" : "Choose premium templates"}</h2>
              <p>Search and select the templates you want to add.</p>
            </div>
            <button
              type="button"
              className="secondary-link action-button"
              onClick={() => setTemplateModalOpen(false)}
            >
              {labels.close}
            </button>
          </div>

          <div className="checkout-template-modal-search">
            <input
              type="search"
              value={templateSearch}
              onChange={(event) => {
                setTemplateSearch(event.target.value);
                setTemplatePage(1);
              }}
              placeholder={language === "bn" ? "\u099f\u09c7\u09ae\u09cd\u09aa\u09b2\u09c7\u099f \u0996\u09c1\u0981\u099c\u09c1\u09a8..." : "Search templates..."}
              aria-label="Search premium templates"
            />
          </div>

          <div className="checkout-template-modal-list">
            {templateLoading ? (
              <div className="empty-inline">{labels.loading}</div>
            ) : templateResults.length > 0 ? (
              templateResults.map((template) => {
                const checked = selectedTemplateIds.includes(template.id);

                return (
                  <label className="checkout-template-modal-item" key={template.id}>
                    <input
                      type="checkbox"
                      checked={checked}
                      aria-label={`Select ${template.template_name || `template ${template.id}`}`}
                      onChange={() => {
                        setSelectedTemplateIds((current) =>
                          checked
                            ? current.filter((id) => id !== template.id)
                            : [...current, template.id],
                        );
                        setSelectedTemplateDetails((current) =>
                          checked
                            ? current.filter((item) => item.id !== template.id)
                            : current.some((item) => item.id === template.id)
                              ? current
                              : [...current, template],
                        );
                      }}
                    />
                    <div className="checkout-template-modal-thumb">
                      {template.image_url ? (
                        <img
                          src={template.image_url}
                          alt={`${template.template_name || "Template"} preview`}
                          loading="lazy"
                        />
                      ) : (
                        <span>No image</span>
                      )}
                    </div>
                    <div className="checkout-template-modal-copy">
                      <strong>{template.template_name || `Template #${template.id}`}</strong>
                      {template.short_description ? <small>{template.short_description}</small> : null}
                    </div>
                    <div className="checkout-template-modal-actions">
                      <strong>{formatPrice(template.discounted_price ?? template.price, currency)}</strong>
                      <a
                        href={getTemplatePreviewHref(template, currency.code)}
                        className="checkout-template-preview-link"
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(event) => event.stopPropagation()}
                      >
                        {labels.preview}
                      </a>
                    </div>
                  </label>
                );
              })
            ) : (
              <div className="empty-inline">{labels.noTemplates}</div>
            )}
          </div>

          <div className="checkout-template-modal-footer">
            <span>{selectedTemplateDetails.length} {labels.selected}</span>
            <div>
              {templateHasMore ? (
                <button
                  type="button"
                  className="secondary-link action-button"
                  onClick={() => setTemplatePage((page) => page + 1)}
                  disabled={templateLoading}
                >
                  {labels.loadMore}
                </button>
              ) : null}
              <button
                type="button"
                className="primary-link action-button"
                onClick={() => setTemplateModalOpen(false)}
              >
                {labels.done}
              </button>
            </div>
          </div>
        </div>
      </div>
    ) : null}
    </>
  );
}
