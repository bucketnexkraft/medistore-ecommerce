import { cache } from "react";

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api/v1";

export type LandingBrandSettings = {
  brand_label?: string | null;
  white_logo_url?: string | null;
  dark_logo_url?: string | null;
  icon_url?: string | null;
  copyright?: string | null;
};

export const fetchLandingBrandSettings = cache(async () => {
  try {
    const response = await fetch(`${apiBaseUrl}/landing/settings`, {
      ...(process.env.NEXT_EXPORT === "true"
        ? { cache: "force-cache" }
        : { next: { revalidate: 60 } }),
    });

    if (!response.ok) {
      return null;
    }

    const raw = await response.text();
    const result = JSON.parse(raw.replace(/^\uFEFF/, ""));

    if (!result?.status) {
      return null;
    }

    return (result.data || null) as LandingBrandSettings | null;
  } catch {
    return null;
  }
});
