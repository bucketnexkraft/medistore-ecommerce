const DEFAULT_LOCAL_ROOT_DOMAIN = "arcade.local";
const DEFAULT_LIVE_PROTOCOL = "https";

export type StorefrontDomainConfig = {
  platformStoreDomain?: string | null;
  storefrontLocalDomain?: string | null;
  defaultStoreProtocol?: string | null;
  managedSubdomainsEnabled?: boolean | number | null;
  customDomainsEnabled?: boolean | number | null;
  autoGenerateStoreLinks?: boolean | number | null;
  companyNameAsSubdomain?: boolean | number | null;
  showStoreLinkDuringOnboarding?: boolean | number | null;
  storeLinkHelpText?: string | null;
  customDomainHelpText?: string | null;
};

export function normalizeHost(value: string | null | undefined) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//i, "")
    .replace(/\/.*$/, "")
    .replace(/:\d+$/, "");
}

export function isLocalHost(host: string | null | undefined) {
  const normalized = normalizeHost(host);

  return (
    normalized === "localhost" ||
    normalized === "127.0.0.1" ||
    normalized.endsWith(".local") ||
    normalized.endsWith(".test")
  );
}

export function resolvePlatformRootDomain(
  host: string | null | undefined,
  config?: StorefrontDomainConfig | null,
) {
  const configuredDomain = normalizeHost(config?.platformStoreDomain);
  const envDomain = normalizeHost(process.env.NEXT_PUBLIC_PLATFORM_ROOT_DOMAIN);

  if (configuredDomain) {
    return configuredDomain;
  }

  if (envDomain) {
    return envDomain;
  }

  const normalizedHost = normalizeHost(host);

  if (!normalizedHost || normalizedHost === "localhost" || normalizedHost === "127.0.0.1") {
    return DEFAULT_LOCAL_ROOT_DOMAIN;
  }

  if (normalizedHost.endsWith(".local") || normalizedHost.endsWith(".test")) {
    return normalizedHost.split(".").slice(-2).join(".");
  }

  const segments = normalizedHost.split(".").filter(Boolean);

  if (segments.length <= 2) {
    return normalizedHost;
  }

  return segments.slice(-2).join(".");
}

export function resolveLocalStoreDomain(
  host: string | null | undefined,
  config?: StorefrontDomainConfig | null,
) {
  const configuredDomain = normalizeHost(config?.storefrontLocalDomain);

  if (configuredDomain) {
    return configuredDomain;
  }

  return resolvePlatformRootDomain(host, config);
}

export function slugifyStoreHandle(value: string) {
  const sanitized = String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");

  return sanitized.slice(0, 40);
}

export function extractStoreHandleFromDomain(
  domain: string | null | undefined,
  rootDomain: string,
) {
  const normalizedDomain = normalizeHost(domain);
  const normalizedRootDomain = normalizeHost(rootDomain);

  if (!normalizedDomain || !normalizedRootDomain) {
    return "";
  }

  if (normalizedDomain === normalizedRootDomain) {
    return "";
  }

  const suffix = `.${normalizedRootDomain}`;

  if (!normalizedDomain.endsWith(suffix)) {
    return "";
  }

  return normalizedDomain.slice(0, -suffix.length);
}

export function buildManagedStoreDomain(handle: string, rootDomain: string) {
  const normalizedHandle = slugifyStoreHandle(handle);
  const normalizedRootDomain = normalizeHost(rootDomain);

  if (!normalizedHandle || !normalizedRootDomain) {
    return "";
  }

  return `${normalizedHandle}.${normalizedRootDomain}`;
}

export function normalizeStoreDomainInput(value: string | null | undefined) {
  return normalizeHost(value);
}

export function resolveStoreProtocol(
  currentHost?: string | null,
  config?: StorefrontDomainConfig | null,
) {
  if (isLocalHost(currentHost)) {
    return "http";
  }

  const configuredProtocol = String(config?.defaultStoreProtocol || "")
    .trim()
    .toLowerCase();

  return configuredProtocol === "http" ? "http" : DEFAULT_LIVE_PROTOCOL;
}

export function buildManagedStoreUrl(
  domain: string,
  currentHost?: string | null,
  config?: StorefrontDomainConfig | null,
) {
  const normalizedDomain = normalizeHost(domain);

  if (!normalizedDomain) {
    return "";
  }

  return `${resolveStoreProtocol(currentHost, config)}://${normalizedDomain}`;
}
