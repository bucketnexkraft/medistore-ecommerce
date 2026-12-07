"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import StoreSetupClient from "./StoreSetupClient";
import { readValidLandingAuth } from "../../shared/lib/auth";
import { toStaticHref } from "../../shared/lib/static-export";
import { getLandingCopy } from "../../shared/lib/landing-copy";
import { useLandingLanguage } from "../../shared/lib/use-landing-language";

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
  plan_ids?: number[];
  short_description?: string | null;
  price?: string | number | null;
  image_url?: string | null;
  categories?: TemplateCategory[];
  tags?: string[];
  pages_count?: number;
  sections_count?: number;
  actions_count?: number;
};

type StoreSetupPayload = {
  selected_template?: Template | null;
  selected_category?: Category | null;
  categories?: Category[];
  templates?: Template[];
};

type StoreSetupSectionProps = {
  initialPayload: StoreSetupPayload | null;
};

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api/v1";

export default function StoreSetupSection({
  initialPayload,
}: StoreSetupSectionProps) {
  const router = useRouter();
  const language = useLandingLanguage();
  const copy = getLandingCopy(language);
  const [payload, setPayload] = useState<StoreSetupPayload | null>(initialPayload);
  const [accessResolved, setAccessResolved] = useState(false);

  useEffect(() => {
    let active = true;

    void readValidLandingAuth().then((session) => {
      if (!active) return;

      if (session?.next_step === "complete") {
        router.replace(toStaticHref("/"));
        return;
      }

      if (session?.next_step === "domain") {
        router.replace(toStaticHref("/domain"));
        return;
      }

      setAccessResolved(true);
    });

    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    let active = true;

    const refreshStoreSetup = async () => {
      try {
        const response = await fetch(
          `${apiBaseUrl}/storefront/ecommerce-setup/public-options`,
          { cache: "no-store" },
        );

        if (!response.ok) {
          return;
        }

        const result = await response.json();

        if (active) {
          setPayload(result?.data || null);
        }
      } catch {
        return;
      } finally {
        if (active) {
        }
      }
    };

    void refreshStoreSetup();

    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(
    () => (Array.isArray(payload?.categories) ? payload.categories : []),
    [payload],
  );
  const templates = useMemo(
    () => (Array.isArray(payload?.templates) ? payload.templates : []),
    [payload],
  );

  if (!accessResolved) {
    return null;
  }

  if (templates.length === 0) {
    return (
      <article className="info-card">
        <h2>{copy.templates.noTemplates}</h2>
        <p>{copy.templates.noTemplatesDescription}</p>
      </article>
    );
  }

  return (
    <StoreSetupClient
      categories={categories}
      templates={templates}
      initialCategoryId={payload?.selected_category?.id || categories[0]?.id || null}
      initialTemplateId={null}
    />
  );
}
