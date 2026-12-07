"use client";

import { FormEvent, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  buildLandingAuthSession,
  buildAdminLoginUrl,
  HAS_CONFIGURED_LANDING_ADMIN_URL,
  persistLandingAuth,
  requestAdminTransferCode,
} from "../../shared/lib/auth";
import {
  ArrowRightIcon,
  EyeClosedIcon,
  EyeOpenIcon,
  MailIcon,
} from "./AuthIcons";
import Button from "../common/Button";
import { toStaticHref } from "../../shared/lib/static-export";

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api/v1";

type SignInFormProps = {
  variant?: "modal" | "page";
  submitLabel?: string;
  defaultRedirect?: string | null;
  onSuccess?: () => void;
  onForgotPassword?: () => void;
  labels?: {
    emailOrPhone: string;
    password: string;
    showPassword: string;
    hidePassword: string;
  };
};

function extractErrorMessage(payload: any) {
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

  return "Login failed. Please check your credentials.";
}

export default function SignInForm({
  variant = "modal",
  submitLabel = "Sign in",
  defaultRedirect = "/#pricing",
  onSuccess,
  onForgotPassword,
  labels,
}: SignInFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect");
  const isAdminHandoff = Boolean(
    pathname === "/login" ||
      (redirect && ["admin", "backoffice"].includes(redirect.trim().toLowerCase())),
  );
  const safeRedirect =
    redirect && redirect.startsWith("/") && !redirect.startsWith("//")
      ? redirect
      : defaultRedirect;
  const isModal = variant === "modal";
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const inputClassName =
    "h-[38px] w-full rounded-[8px] border border-[#d9e2ec] bg-white px-4 pr-12 text-[15px] text-[#212529] outline-none transition placeholder:text-[#adb5bd] focus:border-[#5423E7] focus:shadow-[0_0_0_3px_rgba(84,35,231,0.12)] sm:h-[44px]";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    const adminTab = isAdminHandoff ? window.open("about:blank", "_blank") : null;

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
        throw new Error(extractErrorMessage(payload));
      }

      persistLandingAuth(buildLandingAuthSession(payload));

      if (isAdminHandoff) {
        const transfer = await requestAdminTransferCode(String(payload.token || ""));
        const fallbackAdminLoginUrl = buildAdminLoginUrl(String(transfer.transfer_code || ""));
        const adminLoginUrl = HAS_CONFIGURED_LANDING_ADMIN_URL
          ? fallbackAdminLoginUrl
          : transfer.admin_login_url || fallbackAdminLoginUrl;
        if (adminTab) {
          adminTab.location.href = adminLoginUrl;
        } else {
          window.location.assign(adminLoginUrl);
        }
        return;
      }

      if (
        !safeRedirect &&
        payload?.next_step !== "complete" &&
        typeof payload?.next_step_url === "string" &&
        payload.next_step_url.startsWith("/") &&
        !payload.next_step_url.startsWith("//")
      ) {
        const resumePath = payload.next_step === "template"
          ? "/template-selection?afterPayment=1"
          : String(payload.next_step_url);
        window.location.assign(toStaticHref(resumePath));
        return;
      }

      if (safeRedirect) {
        router.push(safeRedirect);
        router.refresh();
        return;
      }

      onSuccess?.();
      router.refresh();
    } catch (caughtError) {
      adminTab?.close();
      setError(caughtError instanceof Error ? caughtError.message : "Login failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {!isModal && isAdminHandoff ? (
        <div className="rounded-[14px] border border-[#dcd4ff] bg-[#f5f2ff] px-4 py-3 text-sm leading-6 text-[#5423E7]">
          After sign in, we will automatically hand you off to the admin area.
        </div>
      ) : null}

      <div className="space-y-2">
        <label
          htmlFor="identifier"
          className="text-[15px] font-medium leading-6 text-[#212529]"
        >
          {labels?.emailOrPhone || "Email or Phone"}
        </label>
        <div className="relative">
          <input
            id="identifier"
            type="text"
            value={identifier}
            onChange={(event) => setIdentifier(event.target.value)}
            placeholder={labels?.emailOrPhone || "Email or Phone"}
            autoComplete="username"
            autoFocus={isModal}
            required
            className={inputClassName}
          />
          <span className="pointer-events-none absolute inset-y-0 right-4 inline-flex items-center text-[#6c757d]">
            <MailIcon className="h-[18px] w-[18px]" />
          </span>
        </div>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="password"
          className="text-[15px] font-medium leading-6 text-[#212529]"
        >
          {labels?.password || "Password"}
        </label>
        <div className="relative">
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder={labels?.password || "Password"}
            autoComplete="current-password"
            required
            className={inputClassName}
          />
          <button
            type="button"
            className="absolute inset-y-0 right-4 inline-flex cursor-pointer items-center text-[#6c757d] transition hover:text-[#212529]"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? (labels?.hidePassword || "Hide password") : (labels?.showPassword || "Show password")}
          >
            {showPassword ? (
              <EyeOpenIcon className="h-[18px] w-[18px]" />
            ) : (
              <EyeClosedIcon className="h-[18px] w-[18px]" />
            )}
          </button>
        </div>
      </div>

      {error ? (
        <p
          className="rounded-[12px] border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm leading-6 text-rose-700"
          role="alert"
        >
          {error}
        </p>
      ) : null}

      {onForgotPassword ? (
        <button
          type="button"
          onClick={onForgotPassword}
          className="block w-full cursor-pointer text-right text-xs font-semibold text-[#5423E7] transition hover:text-[#3b169f]"
        >
          Forgot password?
        </button>
      ) : null}

      <Button
        type="submit"
        disabled={submitting}
        variant="auth-gradient"
        width="full"
        iconRight={<ArrowRightIcon className="h-[16px] w-[16px]" />}
      >
        {submitting ? "Signing in..." : submitLabel}
      </Button>
    </form>
  );
}
