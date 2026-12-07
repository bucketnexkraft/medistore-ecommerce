"use client";

import SignInForm from "./SignInForm";
import RegisterForm from "./RegisterForm";
import ForgotPasswordForm from "./ForgotPasswordForm";
import { CloseIcon } from "./AuthIcons";
import type { AuthModalMode } from "./AuthModalProvider";
import { useEffect, useState } from "react";
import { getLandingLanguageFromDocument, LANDING_LANGUAGE_EVENT, type LandingLanguage } from "../../shared/lib/landing-language";

type AuthModalProps = {
  mode: AuthModalMode | null;
  onClose: () => void;
  onChangeMode: (mode: AuthModalMode) => void;
};

const modalCopy = {
  signin: {
    title: "Sign in to continue",
    description:
      "Sign in with your email or phone number, then continue the plan purchase and payment flow.",
    switchPrompt: "Need an account?",
    switchLabel: "Register",
    submitLabel: "Sign in",
    switchMode: "register" as const,
  },
  register: {
    title: "Create your account before plan purchase",
    description:
      "Create your account first. After registration, the same session will continue into the pricing and payment flow.",
    switchPrompt: "Already have an account?",
    switchLabel: "Sign in",
    submitLabel: "Register",
    switchMode: "signin" as const,
  },
} as const;

const banglaModalCopy = {
  signin: {
    title: "চালিয়ে যেতে সাইন ইন করুন",
    description: "আপনার ইমেইল বা ফোন নম্বর দিয়ে সাইন ইন করে প্ল্যান ও পেমেন্ট চালিয়ে যান।",
    switchPrompt: "অ্যাকাউন্ট নেই?",
    switchLabel: "রেজিস্টার করুন",
    submitLabel: "সাইন ইন",
    switchMode: "register" as const,
  },
  register: {
    title: "প্ল্যান কেনার আগে অ্যাকাউন্ট তৈরি করুন",
    description: "প্রথমে আপনার অ্যাকাউন্ট তৈরি করুন। এরপর একই সেশন থেকে প্ল্যান ও পেমেন্ট চালিয়ে যেতে পারবেন।",
    switchPrompt: "আগেই অ্যাকাউন্ট আছে?",
    switchLabel: "সাইন ইন",
    submitLabel: "রেজিস্টার করুন",
    switchMode: "signin" as const,
  },
} as const;

export default function AuthModal({
  mode,
  onClose,
  onChangeMode,
}: AuthModalProps) {
  const [language, setLanguage] = useState<LandingLanguage>("en");
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);

  useEffect(() => {
    const syncLanguage = () => setLanguage(getLandingLanguageFromDocument());
    syncLanguage();
    window.addEventListener(LANDING_LANGUAGE_EVENT, syncLanguage);
    return () => window.removeEventListener(LANDING_LANGUAGE_EVENT, syncLanguage);
  }, []);

  if (!mode) {
    return null;
  }

  const content = language === "bn" ? banglaModalCopy[mode] : modalCopy[mode];
  const labels = language === "bn"
    ? { emailOrPhone: mode === "register" ? "ইমেইল" : "ইমেইল বা ফোন", phone: "ফোন", password: "পাসওয়ার্ড", confirmPassword: "পাসওয়ার্ড নিশ্চিত করুন", showPassword: "পাসওয়ার্ড দেখুন", hidePassword: "পাসওয়ার্ড লুকান" }
    : undefined;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-[#05070d]/55 px-4 py-6 backdrop-blur-[2px]"
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`auth-modal-title-${mode}`}
        aria-describedby={`auth-modal-description-${mode}`}
        className="relative max-h-[calc(100vh-24px)] w-full max-w-[600px] overflow-y-auto rounded-[24px] bg-white px-6 pb-5 pt-4 shadow-[0_32px_90px_rgba(7,10,18,0.34)] sm:px-8"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#2c2e35] text-white transition hover:bg-[#1f2127]"
          aria-label="Close authentication modal"
        >
          <CloseIcon className="h-3.5 w-3.5" />
        </button>

        <div className="px-1 pt-2 text-center">
          <h2
            id={`auth-modal-title-${mode}`}
            className="mx-auto max-w-[350px] text-[25px] font-semibold leading-[1.12] tracking-[-0.04em] text-[#212529] sm:text-[28px]"
          >
            {forgotPasswordOpen ? "Reset your password" : content.title}
          </h2>
          <p
            id={`auth-modal-description-${mode}`}
            className="mx-auto mt-2 max-w-[360px] text-[14px] leading-6 text-[#8a93a8]"
          >
            {forgotPasswordOpen
              ? "Recover your account securely with a verification code."
              : content.description}
          </p>
        </div>

        <div className="mt-4">
          {forgotPasswordOpen ? (
            <ForgotPasswordForm
              onSuccess={() => {
                setForgotPasswordOpen(false);
                onChangeMode("signin");
              }}
            />
          ) : mode === "signin" ? (
            <SignInForm
              variant="modal"
              submitLabel={content.submitLabel || "Sign in"}
              labels={labels}
              defaultRedirect={null}
              onSuccess={onClose}
              onForgotPassword={() => setForgotPasswordOpen(true)}
            />
          ) : (
            <RegisterForm
              variant="modal"
              submitLabel={content.submitLabel || "Register"}
              labels={labels}
              successRedirect={null}
              showSecondaryAction={false}
              onSuccess={onClose}
            />
          )}
        </div>

        <div className="mt-4 border-t border-[#e9edf3] pt-4 text-center text-[14px] leading-6 text-[#7d8798]">
          {forgotPasswordOpen ? (
            <button
              type="button"
              onClick={() => setForgotPasswordOpen(false)}
              className="cursor-pointer font-semibold text-[#212529] transition hover:text-[#5423E7]"
            >
              Back to sign in
            </button>
          ) : (
            <>
              {content.switchPrompt}{" "}
              <button
                type="button"
                onClick={() => {
                  setForgotPasswordOpen(false);
                  onChangeMode(content.switchMode);
                }}
                className="cursor-pointer font-semibold text-[#212529] transition hover:text-[#5423E7]"
              >
                {content.switchLabel}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
