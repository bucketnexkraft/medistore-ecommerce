"use client";

import { useEffect } from "react";
import {
  buildAdminLoginUrl,
  readLandingAuth,
  requestAdminTransferCode,
} from "../../../shared/lib/auth";
import { getLandingAdminUrl } from "../../../shared/lib/domain-success";

export default function DomainSuccessClient() {
  useEffect(() => {
    let active = true;

    const redirect = async () => {
      const auth = readLandingAuth();

      if (auth?.token) {
        try {
          const transfer = await requestAdminTransferCode(auth.token);
          const transferCode = String(transfer.transfer_code || "").trim();

          if (active && transferCode) {
            window.location.replace(buildAdminLoginUrl(transferCode));
            return;
          }
        } catch {
          // Fall back to the normal login page if the handoff cannot be issued.
        }
      }

      if (active) {
        window.location.replace(getLandingAdminUrl());
      }
    };

    void redirect();

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="flex min-h-[60vh] items-center justify-center bg-[#FCFBF8] px-6">
      <p className="text-sm font-medium text-slate-500">Redirecting to admin login...</p>
    </main>
  );
}
