import type { NextConfig } from "next";

const isStaticExport = process.env.NEXT_EXPORT === "true";
const isDevelopment = process.env.NODE_ENV === "development";
const devDistDir = ".next-local";

const buildRemotePattern = (value: string | undefined | null) => {
  if (!value) {
    return null;
  }

  try {
    const url = new URL(value);
    return {
      protocol: url.protocol.replace(":", "") as "http" | "https",
      hostname: url.hostname,
      port: url.port,
      pathname: "/**",
    };
  } catch {
    return null;
  }
};

const remotePatterns = [
  buildRemotePattern(process.env.NEXT_PUBLIC_API_URL),
  buildRemotePattern(process.env.NEXT_PUBLIC_API_BASE_URL),
  buildRemotePattern(process.env.NEXT_PUBLIC_STORE_URL),
  buildRemotePattern(process.env.NEXT_PUBLIC_STORAGE_URL),
  {
    protocol: "http",
    hostname: "127.0.0.1",
    port: "3000",
    pathname: "/**",
  },
  {
    protocol: "http",
    hostname: "localhost",
    port: "3000",
    pathname: "/**",
  },
  {
    protocol: "http",
    hostname: "127.0.0.1",
    port: "8000",
    pathname: "/**",
  },
  {
    protocol: "http",
    hostname: "localhost",
    port: "8000",
    pathname: "/**",
  },
].filter(Boolean) as NonNullable<NextConfig["images"]>["remotePatterns"];

const nextConfig: NextConfig = {
  distDir: isDevelopment ? devDistDir : ".next",
  env: { NEXT_EXPORT: isStaticExport ? "true" : "false" },
  outputFileTracingRoot: process.cwd(),
  ...(isStaticExport ? { output: "export" as const } : {}),
  ...(isStaticExport ? { trailingSlash: true } : {}),
  reactStrictMode: true,
  images: {
    ...(isStaticExport ? { unoptimized: true } : {}),
    remotePatterns,
  },
};

export default nextConfig;
