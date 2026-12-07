export type DomainMode = "subdomain" | "custom";

export const suggestedSubdomainSuffixes = [
  "-store",
  "-shop",
  "-online",
  "-official",
] as const;

export function buildSuggestedSubdomainDomains(handle: string, rootDomain: string, limit = 4) {
  const normalizedHandle = String(handle || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
  const normalizedRootDomain = String(rootDomain || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//i, "")
    .replace(/\/.*$/, "")
    .replace(/:\d+$/, "");

  if (!normalizedRootDomain) {
    return [];
  }

  if (!normalizedHandle) {
    return [];
  }

  const baseHandle = normalizedHandle;
  const candidates = new Set<string>([
    baseHandle,
    ...suggestedSubdomainSuffixes.map((suffix) => `${baseHandle}${suffix}`),
    `${baseHandle}-1`,
    `${baseHandle}-2`,
    `${baseHandle}-3`,
    `${baseHandle}-4`,
  ]);

  return Array.from(candidates)
    .filter(Boolean)
    .slice(0, limit)
    .map((candidate) => `${candidate}.${normalizedRootDomain}`);
}
