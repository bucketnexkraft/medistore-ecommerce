const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api/v1";

export const isStaticExport = process.env.NEXT_EXPORT === "true";

export const exportAwareFetchOptions = isStaticExport
  ? ({ cache: "force-cache" } as const)
  : ({ cache: "no-store" } as const);

export function toStaticHref(href: string) {
  const trimmedHref = String(href || "").trim();

  if (!trimmedHref || !isStaticExport) {
    return trimmedHref;
  }

  if (
    trimmedHref.startsWith("http://") ||
    trimmedHref.startsWith("https://") ||
    trimmedHref.startsWith("//") ||
    trimmedHref.startsWith("mailto:") ||
    trimmedHref.startsWith("tel:")
  ) {
    return trimmedHref;
  }

  const [pathWithQuery, hash = ""] = trimmedHref.split("#");
  const [path = "", query = ""] = pathWithQuery.split("?");

  if (!path || path === "/") {
    return query
      ? `/?${query}${hash ? `#${hash}` : ""}`
      : `/${hash ? `#${hash}` : ""}`;
  }

  const normalizedPath = path.endsWith("/") ? path : `${path}/`;
  const querySuffix = query ? `?${query}` : "";
  const hashSuffix = hash ? `#${hash}` : "";

  return `${normalizedPath}${querySuffix}${hashSuffix}`;
}

export type PublicPlan = {
  id: number;
  name?: string | null;
  description?: string | null;
  status?: boolean | number | string | null;
  is_active?: boolean | number | string | null;
  is_free?: string | null;
  plan_type?: string | null;
  price?: string | number | null;
  discount_amount?: string | number | null;
  discount_type?: string | null;
  billing_period?: string | null;
  trial_period?: number | null;
  commission_rate?: string | number | null;
  commission_type?: string | null;
  commission_base?: string | null;
  inventory_item_limit?: number | null;
  monthly_pos_transaction_limit?: number | null;
  warehouse_limit?: number | null;
  user_limit?: number | null;
  allow_inventory?: boolean | number | string | null;
  allow_pos?: boolean | number | string | null;
  features?: string[] | null;
  effective_features?: string[] | null;
  included_plan?: { id: number; name?: string | null } | null;
};

export type PublicTemplate = {
  id: number;
};

type PublicOptionsPayload = {
  templates?: PublicTemplate[];
};

export async function fetchPublicPlans(): Promise<PublicPlan[]> {
  try {
    const response = await fetch(
      `${apiBaseUrl}/public/plans`,
      exportAwareFetchOptions,
    );

    if (!response.ok) {
      return [];
    }

    const result = await response.json();
    return Array.isArray(result?.data) ? result.data : [];
  } catch {
    return [];
  }
}

export function isPublicPlanActive(plan: PublicPlan) {
  const rawStatus = plan.status ?? plan.is_active;

  if (rawStatus == null) {
    return true;
  }

  if (typeof rawStatus === "boolean") {
    return rawStatus;
  }

  if (typeof rawStatus === "number") {
    return rawStatus !== 0;
  }

  const normalizedStatus = String(rawStatus).trim().toLowerCase();

  return !["0", "false", "off", "inactive", "disabled"].includes(normalizedStatus);
}

export async function fetchPublicTemplates(): Promise<PublicTemplate[]> {
  try {
    const response = await fetch(
      `${apiBaseUrl}/storefront/ecommerce-setup/public-options`,
      exportAwareFetchOptions,
    );

    if (!response.ok) {
      return [];
    }

    const result = await response.json();
    const payload = (result?.data || null) as PublicOptionsPayload | null;

    return Array.isArray(payload?.templates) ? payload.templates : [];
  } catch {
    return [];
  }
}
