"use client";

import { useEffect, useMemo, useState } from "react";
import ThemesGrid from "./ThemesGrid";
import ThemesHero from "./ThemesHero";

type ThemeCategory = {
  id: number;
  name: string;
};

type ThemeTemplateCategory = {
  id?: number | null;
  name?: string | null;
};

type ThemeTemplate = {
  id: number;
  template_name: string;
  short_description?: string | null;
  price?: string | number | null;
  original_price?: string | number | null;
  discounted_price?: string | number | null;
  template_type?: string | null;
  discount_amount?: string | number | null;
  discount_type?: string | null;
  plan_price?: string | number | null;
  plan_original_price?: string | number | null;
  plan_discount_amount?: string | number | null;
  plan_discount_type?: string | null;
  total_price?: string | number | null;
  original_total_price?: string | number | null;
  plan?: {
    id?: number | null;
    name?: string | null;
    price?: string | number | null;
    billing_period?: string | null;
  } | null;
  image_url?: string | null;
  categories?: ThemeTemplateCategory[];
};

type PublicOptionsPayload = {
  selected_category?: ThemeCategory | null;
  categories?: ThemeCategory[];
  template_types?: Array<{ code?: string | null; value?: string | null }>;
  templates?: ThemeTemplate[];
};

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api/v1";

function categoryMatchesTemplate(
  category: ThemeCategory,
  template: ThemeTemplate,
) {
  return (template.categories || []).some((templateCategory) => {
    if (templateCategory.id != null && templateCategory.id === category.id) {
      return true;
    }

    return templateCategory.name?.toLowerCase() === category.name.toLowerCase();
  });
}

export default function ThemesCatalogSection() {
  const [payload, setPayload] = useState<PublicOptionsPayload | null>(null);
  const [activeCategoryId, setActiveCategoryId] = useState<number | null>(null);
  const [activeTemplateType, setActiveTemplateType] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadThemes = async () => {
      try {
        const response = await fetch(
          `${apiBaseUrl}/storefront/ecommerce-setup/public-options`,
          { cache: "no-store" },
        );

        if (!response.ok) {
          return;
        }

        const result = await response.json();

        if (!active) {
          return;
        }

        const data = (result?.data || null) as PublicOptionsPayload | null;
        setPayload(
          data
            ? {
                ...data,
                categories: Array.isArray(data.categories) ? data.categories : [],
                template_types: Array.isArray(data.template_types) ? data.template_types : [],
                templates: Array.isArray(data.templates) ? data.templates : [],
              }
            : null,
        );
        setActiveCategoryId(null);
      } catch {
        if (active) {
          setPayload(null);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadThemes();

    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(
    () => payload?.categories?.filter(Boolean) || [],
    [payload],
  );
  const templates = useMemo(
    () => payload?.templates?.filter(Boolean) || [],
    [payload],
  );
  const templateTypeOptions = useMemo(() => {
    const apiTypes = payload?.template_types?.filter((type) => type?.code && type?.value) || [];
    if (apiTypes.length) {
      return apiTypes.map((type) => ({ code: String(type.code), label: String(type.value) }));
    }

    const labels: Record<string, string> = { FREE: "Free", PRMT: "Premium", PTSU: "Premium Single Use", free: "Free", paid: "Premium" };
    const uniqueTypes = Array.from(new Set(templates.map((template) => String(template.template_type || "").trim()).filter(Boolean)));
    return uniqueTypes.map((type) => ({ code: type, label: labels[type] || labels[type.toUpperCase()] || type }));
  }, [payload, templates]);
  const availableCategories = useMemo(
    () =>
      categories.filter((category) =>
        templates.some((template) => categoryMatchesTemplate(category, template)),
      ),
    [categories, templates],
  );

  if (isLoading) {
    return (
      <>
        <ThemesHero
          categories={[]}
          activeCategoryId={null}
          searchTerm=""
          onCategoryChange={() => {}}
          onSearchChange={() => {}}
          isLoading
        />
        <ThemesGrid
          templates={[]}
          categories={[]}
          activeCategoryId={null}
          activeTemplateType="all"
          templateTypeOptions={[]}
          onTemplateTypeChange={() => {}}
          searchTerm=""
          isLoading
        />
      </>
    );
  }

  return (
    <>
      <ThemesHero
        categories={availableCategories}
        activeCategoryId={activeCategoryId}
        searchTerm={searchTerm}
        onCategoryChange={setActiveCategoryId}
        onSearchChange={setSearchTerm}
      />
      <ThemesGrid
        templates={templates}
        categories={availableCategories}
        activeCategoryId={activeCategoryId}
        activeTemplateType={activeTemplateType}
        templateTypeOptions={templateTypeOptions}
        onTemplateTypeChange={setActiveTemplateType}
        searchTerm={searchTerm}
      />
    </>
  );
}
