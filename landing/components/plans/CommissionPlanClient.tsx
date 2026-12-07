"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import {
  buildLandingAuthSession,
  clearLandingAuth,
  clearLandingStoreSelection,
  consumeFreshLandingStoreSelection,
  getAuthHeaders,
  hasFreshLandingStoreSelection,
  persistLandingAuth,
  readLandingAuth,
  readValidLandingAuth,
  readLandingStoreSelection,
} from "../../shared/lib/auth";
import { withPaymentScopeHeaders } from "../../shared/lib/api-client";
import { formatLandingCurrencyAmount, useLandingCurrency, type LandingCurrency } from "../../shared/lib/landing-currency";

type Plan = {
  id: number;
  name: string;
  description?: string | null;
  commission_rate?: string | number | null;
  commission_type?: string | null;
  commission_base?: string | null;
  features?: string[] | null;
};

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api/v1";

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

function normalizeFeatures(plan: Plan) {
  return Array.isArray(plan.features)
    ? plan.features.map((item) => String(item || "").trim()).filter(Boolean)
    : [];
}

function formatCommission(plan: Plan, currency: LandingCurrency) {
  const amount = Number(plan.commission_rate || 0);

  if (plan.commission_type === "fixed") {
    return formatLandingCurrencyAmount(amount, currency);
  }

  const precision = Number.isFinite(Number(currency.precision)) ? Number(currency.precision) : 2;
  return `${Number.isFinite(amount) ? amount.toFixed(precision) : "0.00"}%`;
}

export default function CommissionPlanClient({ chosenPlan }: { chosenPlan: Plan }) {
  const { currency } = useLandingCurrency();
  const [sessionToken, setSessionToken] = useState("");
  const [selectedTemplateName, setSelectedTemplateName] = useState("");
  const [selectedCategoryName, setSelectedCategoryName] = useState("");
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

      setSessionToken(String(session?.token || ""));

      if (hasFreshLandingStoreSelection()) {
        setSelectedTemplateName(String(selection?.templateName || ""));
        setSelectedCategoryName(String(selection?.categoryName || ""));
      }

      consumeFreshLandingStoreSelection();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  const features = normalizeFeatures(chosenPlan);

  const buildSetupRedirectUrl = (templateId?: number | null) => {
    return templateId
      ? "/domain?plan_payment=success"
      : "/template-selection?afterPayment=1&plan_payment=success";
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

  const handleActivate = async () => {
    if (!sessionToken) {
      setAuthMode("signin");
      return;
    }

    const validSession = await readValidLandingAuth();

    if (!validSession?.token) {
      setSessionToken("");
      setAuthMode("signin");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const storedSelection = readLandingStoreSelection();
      const selectedTemplateId = storedSelection?.templateId || null;
      const response = await fetch(`${apiBaseUrl}/plans/select`, {
        method: "POST",
        headers: {
          ...withPaymentScopeHeaders(getAuthHeaders(validSession.token), "plan_purchase"),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          plan_id: chosenPlan.id,
          template_ids: selectedTemplateId ? [selectedTemplateId] : [],
          category_id: storedSelection?.categoryId || null,
        }),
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

        throw new Error(payload?.message || "Failed to activate commission plan.");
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

      if (payload?.data?.access_granted) {
        window.location.assign(buildSetupRedirectUrl(selectedTemplateId));
        return;
      }

      setError(payload?.message || "Commission plan activation could not continue.");
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Failed to activate commission plan.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    clearLandingAuth();
    setSessionToken("");
  };

  return (
    <section className="checkout-layout">
      <div className="checkout-main">
        <article className="checkout-card checkout-plan-overview">
          <div className="checkout-plan-main">
            <div className="section-heading compact">
              <p className="eyebrow">Commission Plan</p>
              <h2>{chosenPlan.name}</h2>
              <p>{chosenPlan.description || "Commission-based access for fully unlocked stores."}</p>
            </div>

            <div className="checkout-selection-strip">
              <div className="checkout-selection-block">
                <span className="checkout-selection-label">Template</span>
                <strong>{selectedTemplateName || "Choose after activation"}</strong>
              </div>
              <div className="checkout-selection-block">
                <span className="checkout-selection-label">Category</span>
                <strong>{selectedCategoryName || "Store setup starts right after activation"}</strong>
              </div>
            </div>

            <div className="checkout-metrics">
              <span>All features unlocked</span>
              <span>Direct activation</span>
              <span>Commission billed after orders</span>
            </div>
          </div>

          <div className="checkout-plan-price-card">
            <span className="checkout-selection-label">Commission model</span>
            <strong className="checkout-plan-price-value">{formatCommission(chosenPlan, currency)}</strong>
            <p>
              Per order on{" "}
              {String(chosenPlan.commission_base || "total_amount").replaceAll("_", " ")}
            </p>
          </div>
        </article>

        <article className="checkout-card checkout-auth-card">
          <div className="section-heading compact">
            <p className="eyebrow">Step 1</p>
            <h2>{sessionToken ? "Company account connected" : "Account access"}</h2>
            <p>
              {sessionToken
                ? "Your company is signed in. Activate the commission plan and continue to store setup."
                : "Sign in or create a company account to activate this commission plan instantly."}
            </p>
          </div>

          {sessionToken ? (
            <div className="checkout-auth-success">
              <div>
                <span className="checkout-auth-success-label">Authenticated</span>
                <strong>Company session is active</strong>
                <p>You can activate the commission plan now, or switch to another company account.</p>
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
                  className={authMode === "signin" ? "checkout-auth-tab active" : "checkout-auth-tab"}
                  onClick={() => {
                    setAuthMode("signin");
                    setAuthError("");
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
                      <p>Use your existing company email or phone to activate this plan.</p>
                    </div>

                    <div className="auth-grid">
                      <div className="auth-field">
                        <label htmlFor="commission_plan_identifier">Email or Phone</label>
                        <input
                          id="commission_plan_identifier"
                          type="text"
                          value={identifier}
                          onChange={(event) => setIdentifier(event.target.value)}
                          placeholder="you@example.com or 01XXXXXXXXX"
                          required
                        />
                      </div>

                      <div className="auth-field">
                        <label htmlFor="commission_plan_password">Password</label>
                        <div className="auth-password-wrap">
                          <input
                            id="commission_plan_password"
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
                      <p>Create the company here and activate the commission plan immediately.</p>
                    </div>

                    <div className="auth-grid">
                      <div className="auth-field">
                        <label htmlFor="commission_plan_email">Email</label>
                        <input
                          id="commission_plan_email"
                          type="email"
                          value={companyForm.email}
                          onChange={(event) => handleRegisterChange("email", event.target.value)}
                          required
                        />
                      </div>

                      <div className="auth-field">
                        <label htmlFor="commission_plan_phone">Phone</label>
                        <input
                          id="commission_plan_phone"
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
                        <label htmlFor="commission_plan_register_password">Password</label>
                        <div className="auth-password-wrap">
                          <input
                            id="commission_plan_register_password"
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
                        <label htmlFor="commission_plan_register_password_confirmation">
                          Confirm Password
                        </label>
                        <div className="auth-password-wrap">
                          <input
                            id="commission_plan_register_password_confirmation"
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

        <article className="checkout-card checkout-submit-card">
          <div className="section-heading compact">
            <p className="eyebrow">Step 2</p>
            <h2>{sessionToken ? "Activate commission plan" : "Complete account step first"}</h2>
            <p>
              {sessionToken
                ? "No checkout is required. Activate the plan now and future ecommerce orders will generate commission dues."
                : "Sign in or register above. Activation will unlock right after authentication."}
            </p>
          </div>

          <div className="checkout-final-grid">
            <div className="summary-box checkout-final-summary">
              <p className="summary-label">Plan</p>
              <h3>{chosenPlan.name}</h3>
              <p className="summary-price">{formatCommission(chosenPlan, currency)}</p>
              <p>
                Commission on{" "}
                {String(chosenPlan.commission_base || "total_amount").replaceAll("_", " ")}.
              </p>
            </div>

            <div className="checkout-final-panel">
              {!sessionToken ? (
                <div className="login-notice">
                  Complete the account step above to activate this plan.
                </div>
              ) : null}

              {error ? <p className="auth-error checkout-error">{error}</p> : null}

              <button
                type="button"
                disabled={submitting || !sessionToken}
                className="primary-link action-button"
                onClick={handleActivate}
              >
                {submitting ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Activating plan...
                  </span>
                ) : (
                  "Activate Commission Plan"
                )}
              </button>

              <div className="checkout-actions checkout-actions-inline">
                <Link href="/themes" className="secondary-link">
                  Open Store
                </Link>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
