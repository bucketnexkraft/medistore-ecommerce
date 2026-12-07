"use client";
/* eslint-disable react-hooks/set-state-in-effect */

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { getLandingSessionDomain, readLandingAuth, readValidLandingAuth, type LandingAuthSession } from "../../../shared/lib/auth";
import { toStaticHref } from "../../../shared/lib/static-export";
import { readDomainSuccess } from "../../../shared/lib/domain-success";

function canAccessDomainPage(session: LandingAuthSession | null) {
  if (!session?.token || !session?.user?.company_id) {
    return false;
  }

  const hasTemplate = Boolean(session.selected_e_template_id);
  const hasDomain = Boolean(getLandingSessionDomain(session));

  if (session.next_step === "complete" || (hasDomain && session.needs_domain_setup === false)) {
    return false;
  }

  return (session.next_step === "domain" && !hasDomain) || (hasTemplate && !hasDomain);
}

function DomainPageSkeleton() {
  return (
    <div className="mx-auto max-w-[1162px] px-4 pb-24 pt-32 lg:px-8 lg:pb-32 lg:pt-40" aria-busy="true" aria-label="Loading domain setup">
      <div className="h-8 w-20 animate-pulse rounded-full bg-[#F3F4F6]" />
      <div className="mt-8 h-16 w-full max-w-[560px] animate-pulse rounded-xl bg-[#F3F4F6]" />
      <div className="mt-5 h-5 w-full max-w-[620px] animate-pulse rounded bg-[#F3F4F6]" />
      <div className="mt-8 h-[520px] animate-pulse rounded-[20px] border border-[#ECE7F5] bg-white" />
    </div>
  );
}

export default function DomainAccessGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    let active = true;
    const localSession = readLandingAuth();

    if (getLandingSessionDomain(localSession) && readDomainSuccess(localSession?.user?.company_id)) {
      router.replace(toStaticHref("/domain/success"));
      return () => {
        active = false;
      };
    }

    if (canAccessDomainPage(localSession)) {
      setAllowed(true);
    }

    void readValidLandingAuth().then((session) => {
      if (!active) return;

      if (!session?.token || !session?.user?.company_id) {
        router.replace(toStaticHref("/"));
        return;
      }

      if (!canAccessDomainPage(session)) {
        const hasConfiguredDomain = Boolean(getLandingSessionDomain(session)) || session.next_step === "complete";
        const nextPath = hasConfiguredDomain
          ? "/domain/success"
          : session.next_step === "template" || session.next_step_url === "/store"
          ? "/template-selection?afterPayment=1"
          : session.next_step_url || "/";
        router.replace(toStaticHref(nextPath));
        return;
      }

      setAllowed(true);
    });

    return () => {
      active = false;
    };
  }, [router]);

  return allowed ? children : <DomainPageSkeleton />;
}
