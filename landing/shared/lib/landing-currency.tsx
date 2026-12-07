"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type LandingCurrency = {
  id: number;
  name: string;
  code: string;
  symbol: string;
  exchange_rate: number;
  label?: string;
  is_default?: boolean;
  precision?: number;
  currency_format?: "left" | "right" | "both";
};

type CurrencyContextValue = {
  currencies: LandingCurrency[];
  currency: LandingCurrency;
  setCurrencyCode: (code: string) => void;
  isLoading: boolean;
  formatPrice: (value: string | number | null | undefined) => string;
};

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api/v1";
const defaultCurrency: LandingCurrency = {
  id: 0,
  name: "US Dollar",
  code: "USD",
  symbol: "$",
  exchange_rate: 1,
  precision: 2,
  currency_format: "left",
};
const LANDING_CURRENCY_CACHE_KEY = "landing-currencies-cache";
const LANDING_CURRENCY_CODE_KEY = "landing-currency";
const CurrencyContext = createContext<CurrencyContextValue | null>(null);

function normalizeCurrency(item: LandingCurrency): LandingCurrency {
  const currencyFormat = item.currency_format;

  return {
    ...item,
    code: String(item.code || "USD").toUpperCase(),
    symbol: String(item.symbol || ""),
    exchange_rate: Number(item.exchange_rate || 1),
    precision: Number.isFinite(Number(item.precision))
      ? Math.max(0, Math.min(6, Number(item.precision)))
      : 2,
    currency_format: currencyFormat === "left" || currencyFormat === "right" || currencyFormat === "both"
      ? currencyFormat
      : "left",
  };
}

function readCachedCurrencies() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const cached = JSON.parse(window.localStorage.getItem(LANDING_CURRENCY_CACHE_KEY) || "null");
    return Array.isArray(cached)
      ? cached.map(normalizeCurrency).filter((item) => item.code)
      : [];
  } catch {
    return [];
  }
}

function selectCurrency(items: LandingCurrency[]) {
  const storedCode = typeof window !== "undefined"
    ? window.localStorage.getItem(LANDING_CURRENCY_CODE_KEY)?.toUpperCase()
    : null;

  return items.find((item) => item.code === storedCode)
    || items.find((item) => item.is_default)
    || items.find((item) => item.code === "USD")
    || items[0]
    || defaultCurrency;
}

export function formatLandingCurrencyAmount(
  value: string | number | null | undefined,
  currency: LandingCurrency,
) {
  const amount = Number(value || 0) * Math.max(Number(currency.exchange_rate || 1), 0);
  const rawPrecision = Number(currency.precision ?? 2);
  const precision = Number.isFinite(rawPrecision)
    ? Math.max(0, Math.min(6, rawPrecision))
    : 2;
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
  }).format(Number.isFinite(amount) ? amount : 0);

  if (!currency.symbol) {
    return `${formatted} ${currency.code}`;
  }

  switch (currency.currency_format) {
    case "right":
      return `${formatted} ${currency.symbol}`;
    case "both":
      return `${currency.symbol} ${formatted} ${currency.code}`;
    case "left":
    default:
      return `${currency.symbol} ${formatted}`;
  }
}

export function LandingCurrencyProvider({ children }: { children: ReactNode }) {
  const [currencies, setCurrencies] = useState<LandingCurrency[]>([defaultCurrency]);
  const [currency, setCurrency] = useState<LandingCurrency>(defaultCurrency);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadCurrencies = async () => {
      try {
        const cachedCurrencies = readCachedCurrencies();
        if (cachedCurrencies.length > 0 && active) {
          setCurrencies(cachedCurrencies);
          setCurrency(selectCurrency(cachedCurrencies));
        }

        const response = await fetch(`${apiBaseUrl}/landing/currencies`, { cache: "no-store" });
        const raw = await response.text();
        const result = JSON.parse(raw.replace(/^\uFEFF/, ""));
        const nextCurrencies = Array.isArray(result?.data) ? result.data : [];

        if (!active || nextCurrencies.length === 0) {
          return;
        }

        const normalized = nextCurrencies.map(normalizeCurrency);
        const selected = selectCurrency(normalized);

        setCurrencies(normalized);
        setCurrency(selected);
        window.localStorage.setItem(LANDING_CURRENCY_CACHE_KEY, JSON.stringify(normalized));
      } catch {
        // Keep USD fallback when currencies are temporarily unavailable.
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadCurrencies();
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo<CurrencyContextValue>(() => ({
    currencies,
    currency,
    setCurrencyCode: (code: string) => {
      const next = currencies.find((item) => item.code === code);
      if (!next) return;
      setCurrency(next);
      window.localStorage.setItem(LANDING_CURRENCY_CODE_KEY, next.code);
    },
    isLoading,
    formatPrice: (amount) => formatLandingCurrencyAmount(amount, currency),
  }), [currencies, currency, isLoading]);

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useLandingCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error("useLandingCurrency must be used inside LandingCurrencyProvider");
  }
  return context;
}
