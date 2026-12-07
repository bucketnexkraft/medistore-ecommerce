"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthModal } from "../../components/auth/AuthModalProvider";
import {
  buildLandingAuthSession,
  consumeLandingTransferCode,
  persistLandingAuth,
} from "../../shared/lib/auth";

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginContent />
    </Suspense>
  );
}

function LoginContent() {
  const { openAuthModal } = useAuthModal();
  const router = useRouter();
  const searchParams = useSearchParams();
  const transferCode = searchParams.get("transfer_code")?.trim() || "";
  const redirect = searchParams.get("redirect")?.trim() || "";
  const [handoffError, setHandoffError] = useState("");

  useEffect(() => {
    if (transferCode) {
      let active = true;

      const consumeTransferCode = async () => {
        try {
          const payload = await consumeLandingTransferCode(transferCode);

          if (!active) return;

          persistLandingAuth(buildLandingAuthSession(payload));
          const nextPath =
            redirect.startsWith("/") && !redirect.startsWith("//")
              ? redirect
              : typeof payload.next_step_url === "string" && payload.next_step_url.startsWith("/")
                ? payload.next_step_url
                : "/";

          router.replace(nextPath);
          router.refresh();
        } catch (error) {
          if (active) {
            setHandoffError(error instanceof Error ? error.message : "Landing login transfer failed.");
          }
        }
      };

      void consumeTransferCode();

      return () => {
        active = false;
      };
    }

    openAuthModal("signin");
  }, [openAuthModal, redirect, router, transferCode]);

  return (
    <main className="landing-shell">
      <section className="info-card">
        <p className="eyebrow">{transferCode ? "Secure sign in" : "Sign In"}</p>
        <h1>{transferCode ? "Signing you in…" : "Sign in to continue"}</h1>
        <p>{handoffError || (transferCode ? "Please wait while we securely connect your account." : "The sign-in dialog is opening.")}</p>
      </section>
    </main>
  );
}
