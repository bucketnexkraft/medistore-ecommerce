"use client";

import { FormEvent, useEffect, useState } from "react";

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api/v1";

function extractErrorMessage(payload: unknown, fallback: string) {
  const flatten = (value: unknown): string[] => {
    if (typeof value === "string" && value.trim()) return [value.trim()];
    if (Array.isArray(value)) return value.flatMap(flatten);
    if (value && typeof value === "object") return Object.values(value).flatMap(flatten);
    return [];
  };

  const messages = [
    ...flatten((payload as Record<string, unknown> | null)?.errors),
    ...flatten((payload as Record<string, unknown> | null)?.message),
  ];

  return messages[0] || fallback;
}

export default function ForgotPasswordForm({ onSuccess }: { onSuccess: () => void }) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = window.setInterval(() => setCooldown((value) => Math.max(value - 1, 0)), 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const requestCode = async (event?: FormEvent) => {
    event?.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const response = await fetch(`${apiBaseUrl}/forgot-password/request`, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.status) {
        throw new Error(extractErrorMessage(payload, "Unable to send verification code."));
      }
      setStep(2);
      setCooldown(Number(payload?.data?.resend_after_seconds || 60));
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Unable to send verification code.");
    } finally {
      setSubmitting(false);
    }
  };

  const verifyCode = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const response = await fetch(`${apiBaseUrl}/forgot-password/verify`, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), code: code.trim() }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.status) {
        throw new Error(extractErrorMessage(payload, "Invalid verification code."));
      }
      setResetToken(String(payload?.data?.reset_token || ""));
      setStep(3);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Invalid verification code.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetPassword = async (event: FormEvent) => {
    event.preventDefault();
    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmation) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const response = await fetch(`${apiBaseUrl}/forgot-password/reset`, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          reset_token: resetToken,
          new_password: newPassword,
          new_password_confirmation: confirmation,
        }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.status) {
        throw new Error(extractErrorMessage(payload, "Password reset failed."));
      }
      onSuccess();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Password reset failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = "h-10 w-full rounded-lg border border-[#d9e2ec] bg-white px-3 text-sm text-[#212529] outline-none focus:border-[#5423E7] focus:ring-2 focus:ring-[#5423E7]/10";

  return (
    <div className="space-y-3">
      <p className="text-center text-xs text-[#8a93a8]">
        {step === 1 ? "Enter your email to receive a verification code." : null}
        {step === 2 ? `Enter the 6-digit code sent to ${email}.` : null}
        {step === 3 ? "Choose a new password for your account." : null}
      </p>

      {step === 1 ? (
        <form onSubmit={requestCode} className="space-y-3">
          <label className="block text-sm font-medium text-[#212529]">
            Email
            <input className={`${inputClass} mt-1.5`} type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoFocus />
          </label>
          <button className="h-10 w-full rounded-full bg-gradient-to-r from-[#7200ff] to-[#a100ff] text-sm font-semibold text-white disabled:opacity-60" disabled={submitting}>
            {submitting ? "Sending..." : "Send verification code"}
          </button>
        </form>
      ) : null}

      {step === 2 ? (
        <form onSubmit={verifyCode} className="space-y-3">
          <label className="block text-sm font-medium text-[#212529]">
            Verification code
            <input className={`${inputClass} mt-1.5 text-center tracking-[0.35em]`} inputMode="numeric" maxLength={6} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))} required autoFocus />
          </label>
          <div className="flex gap-2">
            <button type="button" className="h-10 flex-1 rounded-full border border-[#d9e2ec] text-sm font-semibold text-[#4b5563]" onClick={() => setStep(1)}>Back</button>
            <button className="h-10 flex-1 rounded-full bg-gradient-to-r from-[#7200ff] to-[#a100ff] text-sm font-semibold text-white disabled:opacity-60" disabled={submitting}>Verify</button>
          </div>
          <button type="button" className="block w-full text-center text-xs font-semibold text-[#5423E7] disabled:text-[#9ca3af]" onClick={() => void requestCode()} disabled={submitting || cooldown > 0}>
            {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
          </button>
        </form>
      ) : null}

      {step === 3 ? (
        <form onSubmit={resetPassword} className="space-y-3">
          <label className="block text-sm font-medium text-[#212529]">New password<input className={`${inputClass} mt-1.5`} type="password" minLength={6} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required autoFocus /></label>
          <label className="block text-sm font-medium text-[#212529]">Confirm password<input className={`${inputClass} mt-1.5`} type="password" minLength={6} value={confirmation} onChange={(event) => setConfirmation(event.target.value)} required /></label>
          <button className="h-10 w-full rounded-full bg-gradient-to-r from-[#7200ff] to-[#a100ff] text-sm font-semibold text-white disabled:opacity-60" disabled={submitting}>{submitting ? "Resetting..." : "Reset password"}</button>
        </form>
      ) : null}

      {error ? <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs leading-5 text-rose-700" role="alert">{error}</p> : null}
    </div>
  );
}
