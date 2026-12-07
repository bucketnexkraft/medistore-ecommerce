"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  buildLandingAuthSession,
  persistLandingAuth,
} from "../../shared/lib/auth";
import { toStaticHref } from "../../shared/lib/static-export";
import {
  ArrowRightIcon,
  EyeClosedIcon,
  EyeOpenIcon,
  MailIcon,
  PhoneIcon,
} from "./AuthIcons";
import Button from "../common/Button";
import { resolveLandingReferralCode } from "../../shared/lib/landing-referral";

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api/v1";

type RegisterFormProps = {
  variant?: "modal" | "page";
  submitLabel?: string;
  successRedirect?: string | null;
  showSecondaryAction?: boolean;
  onSuccess?: () => void;
  labels?: {
    emailOrPhone: string;
    phone?: string;
    password: string;
    confirmPassword: string;
    referralCode?: string;
    showPassword: string;
    hidePassword: string;
  };
};

function flattenErrorMessages(value: unknown): string[] {
  if (typeof value === "string" && value.trim()) {
    return [value.trim()];
  }

  if (Array.isArray(value)) {
    return value.flatMap(flattenErrorMessages);
  }

  if (value && typeof value === "object") {
    return Object.values(value).flatMap(flattenErrorMessages);
  }

  return [];
}

function extractErrorMessage(payload: Record<string, unknown> | null) {
  const messages = [
    ...flattenErrorMessages(payload?.errors),
    ...flattenErrorMessages(payload?.message),
    ...flattenErrorMessages(payload?.msg),
    ...flattenErrorMessages(payload?.error),
  ];

  return messages.length > 0
    ? messages.join(" ")
    : "Registration failed. Please try again.";
}

export default function RegisterForm({
  variant = "modal",
  submitLabel = "Register",
  successRedirect = "/#pricing",
  showSecondaryAction = false,
  onSuccess,
  labels,
}: RegisterFormProps) {
  const router = useRouter();
  const isModal = variant === "modal";
  const [form, setForm] = useState(() => ({
    email: "",
    phone: "",
    referral_code: resolveLandingReferralCode() || "",
    password: "",
    password_confirmation: "",
  }));
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const inputClassName = `w-full rounded-[8px] border border-[#d9e2ec] bg-white px-4 pr-12 text-[15px] text-[#212529] outline-none transition placeholder:text-[#adb5bd] focus:border-[#5423E7] focus:shadow-[0_0_0_3px_rgba(84,35,231,0.12)] ${isModal ? "h-[38px]" : "h-[38px] sm:h-[44px]"}`;
  const formSpacing = isModal ? "space-y-3" : "space-y-4";
  const fieldSpacing = isModal ? "space-y-1" : "space-y-2";

  const handleChange = (key: keyof typeof form, value: string) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const buildRegisterPayload = () => {
    return {
      first_name: "Store",
      last_name: "",
      email: form.email.trim(),
      phone: form.phone.trim(),
      referral_code: form.referral_code.trim() || resolveLandingReferralCode(),
      password: form.password,
      password_confirmation: form.password_confirmation,
    };
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (form.password !== form.password_confirmation) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    setError("");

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
        throw new Error(extractErrorMessage(payload));
      }

      persistLandingAuth(buildLandingAuthSession(payload));

      if (successRedirect) {
        router.push(successRedirect);
        router.refresh();
        return;
      }

      onSuccess?.();
      router.refresh();
    } catch (caughtError) {
      setError(
        caughtError instanceof Error ? caughtError.message : "Registration failed.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={formSpacing}>
      <div className={fieldSpacing}>
        <label
          htmlFor="email"
          className="text-[15px] font-medium leading-6 text-[#212529]"
        >
          {labels?.emailOrPhone || "Email"}
        </label>
        <div className="relative">
          <input
            id="email"
            type="email"
            value={form.email}
            onChange={(event) => handleChange("email", event.target.value)}
            placeholder={labels?.emailOrPhone || "Email"}
            autoComplete="email"
            autoFocus={isModal}
            required
            className={inputClassName}
          />
          <span className="pointer-events-none absolute inset-y-0 right-4 inline-flex items-center text-[#6c757d]">
            <MailIcon className="h-[18px] w-[18px]" />
          </span>
        </div>
      </div>

      <div className={fieldSpacing}>
        <label
          htmlFor="phone"
          className="text-[15px] font-medium leading-6 text-[#212529]"
        >
          {labels?.phone || "Phone"}
        </label>
        <div className="relative">
          <input
            id="phone"
            type="tel"
            value={form.phone}
            onChange={(event) => handleChange("phone", event.target.value)}
            placeholder={labels?.phone || "Phone"}
            autoComplete="tel"
            inputMode="tel"
            required
            className={inputClassName}
          />
          <span className="pointer-events-none absolute inset-y-0 right-4 inline-flex items-center text-[#6c757d]">
            <PhoneIcon className="h-[18px] w-[18px]" />
          </span>
        </div>
      </div>

      <div className={fieldSpacing}>
        <label
          htmlFor="referral_code"
          className="text-[15px] font-medium leading-6 text-[#212529]"
        >
          {labels?.referralCode || "Referral Code"}{" "}
          <span className="text-[#8a93a8]">(Optional)</span>
        </label>
        <div className="relative">
          <input
            id="referral_code"
            type="text"
            value={form.referral_code}
            onChange={(event) => handleChange("referral_code", event.target.value)}
            placeholder={labels?.referralCode || "Referral Code"}
            autoComplete="off"
            className={inputClassName}
          />
        </div>
      </div>

      <div className={fieldSpacing}>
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
            value={form.password}
            onChange={(event) => handleChange("password", event.target.value)}
            placeholder={labels?.password || "Password"}
            autoComplete="new-password"
            minLength={6}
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

      <div className={fieldSpacing}>
        <label
          htmlFor="password_confirmation"
          className="text-[15px] font-medium leading-6 text-[#212529]"
        >
          {labels?.confirmPassword || "Confirm Password"}
        </label>
        <div className="relative">
          <input
            id="password_confirmation"
            type={showConfirmPassword ? "text" : "password"}
            value={form.password_confirmation}
            onChange={(event) =>
              handleChange("password_confirmation", event.target.value)
            }
            placeholder={labels?.confirmPassword || "Confirm Password"}
            autoComplete="new-password"
            minLength={6}
            required
            className={inputClassName}
          />
          <button
            type="button"
            className="absolute inset-y-0 right-4 inline-flex cursor-pointer items-center text-[#6c757d] transition hover:text-[#212529]"
            onClick={() => setShowConfirmPassword((value) => !value)}
            aria-label={showConfirmPassword ? (labels?.hidePassword || "Hide confirm password") : (labels?.showPassword || "Show confirm password")}
          >
            {showConfirmPassword ? (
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

      <Button
        type="submit"
        disabled={submitting}
        variant="auth-gradient"
        width="full"
        iconRight={<ArrowRightIcon className="h-[16px] w-[16px]" />}
      >
        {submitting ? "Registering..." : submitLabel}
      </Button>

      {!isModal && showSecondaryAction ? (
        <div className="flex flex-wrap gap-3">
          <Link
            href={toStaticHref("/themes")}
            className="inline-flex h-11 items-center justify-center rounded-full border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:text-slate-950"
          >
            Browse Themes
          </Link>
        </div>
      ) : null}
    </form>
  );
}
