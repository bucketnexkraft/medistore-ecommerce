"use client";
/* eslint-disable react-hooks/set-state-in-effect */

import { useEffect, useState } from "react";
import { FiArrowLeft, FiArrowRight, FiCheck, FiCopy, FiRefreshCw } from "react-icons/fi";
import { normalizeStoreDomainInput, slugifyStoreHandle } from "../../../shared/lib/storefront-domain";
import { useLandingLanguage } from "../../../shared/lib/use-landing-language";
import { getDomainCopy } from "../_data/domainCopy";

type CheckState = "idle" | "checking" | "ok" | "bad" | "skip";
type AvailabilityState = "idle" | "checking" | "available" | "unavailable" | "error";

type DomainCheck = {
  description: string;
  state: CheckState;
  label: string;
};

type DnsAnswer = {
  type?: number;
  data?: string;
};

type DnsResponse = {
  Answer?: DnsAnswer[];
};

type CustomDomainFlowProps = {
  initialDomain?: string;
  initialStoreName?: string;
  platformTarget: string;
  saving: boolean;
  saveError?: string;
  validateStore: (storeDomain: string) => Promise<{
    valid: boolean;
    message: string;
    suggestions: string[];
  }>;
  checkDomainAvailability: (domain: string) => Promise<{ available: boolean }>;
  onConnect: (payload: {
    customDomain: string;
    storeDomain: string;
    verificationToken: string;
  }) => Promise<void>;
};

function initialChecksFor(copy: ReturnType<typeof getDomainCopy>): Record<string, DomainCheck> {
  return {
    root: { description: copy.waitingRootDomain, state: "idle", label: copy.waiting },
    txt: { description: copy.waitingOwnership, state: "idle", label: copy.waiting },
    cname: { description: copy.waitingRouting, state: "idle", label: copy.waiting },
    resolve: { description: copy.waitingWww, state: "idle", label: copy.waiting },
    https: { description: copy.browserHttps, state: "idle", label: copy.waiting },
  };
}

function cleanDnsValue(value: string | undefined) {
  return String(value || "")
    .trim()
    .replace(/^"(.*)"$/, "$1")
    .replace(/\.$/, "");
}

function isValidDomain(domain: string) {
  return /^(?=.{4,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(domain);
}

function verificationTokenFor(domain: string) {
  const storageKey = `store-domain-verification:${domain}`;
  const existingToken = window.localStorage.getItem(storageKey);

  if (existingToken) {
    return existingToken;
  }

  const randomValue =
    typeof window.crypto?.randomUUID === "function"
      ? window.crypto.randomUUID().replace(/-/g, "")
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
  const token = `verify=${randomValue.slice(0, 24)}`;
  window.localStorage.setItem(storageKey, token);

  return token;
}

async function dnsLookup(name: string, type: "A" | "TXT" | "CNAME") {
  const url = `https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`;
  const response = await fetch(url, {
    headers: { Accept: "application/dns-json" },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`DNS lookup failed with status ${response.status}.`);
  }

  return (await response.json()) as DnsResponse;
}

function statusClasses(state: CheckState) {
  if (state === "ok") return "bg-[#E8F7EE] text-[#187844]";
  if (state === "bad") return "bg-[#FDECEC] text-[#B42318]";
  if (state === "skip") return "bg-[#EEF0F4] text-[#606672]";
  return "bg-[#FFF4D6] text-[#795B06]";
}

function availabilityClasses(state: AvailabilityState) {
  if (state === "available") return "bg-[#E8F7EE] text-[#187844]";
  if (state === "unavailable" || state === "error") return "bg-[#FDECEC] text-[#B42318]";
  if (state === "checking") return "bg-[#FFF4D6] text-[#795B06]";
  return "bg-[#EEF0F4] text-[#606672]";
}

export default function CustomDomainFlow({
  initialDomain = "",
  initialStoreName = "",
  platformTarget,
  saving,
  saveError,
  validateStore,
  checkDomainAvailability,
  onConnect,
}: CustomDomainFlowProps) {
  const copy = getDomainCopy(useLandingLanguage());
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [domainInput, setDomainInput] = useState(initialDomain);
  const [storeName, setStoreName] = useState(slugifyStoreHandle(initialStoreName));
  const [domain, setDomain] = useState("");
  const [verificationToken, setVerificationToken] = useState("");
  const [validationError, setValidationError] = useState("");
  const [checking, setChecking] = useState(false);
  const [validatingStore, setValidatingStore] = useState(false);
  const [storeAvailability, setStoreAvailability] = useState<AvailabilityState>("idle");
  const [customDomainAvailability, setCustomDomainAvailability] = useState<AvailabilityState>("idle");
  const [copiedRecord, setCopiedRecord] = useState<string | null>(null);
  const [checks, setChecks] = useState(() => initialChecksFor(copy));

  const platformDomain = normalizeStoreDomainInput(platformTarget);
  const normalizedStoreName = slugifyStoreHandle(storeName);
  const target = normalizedStoreName && platformDomain
    ? `${normalizedStoreName}.${platformDomain}`
    : "";
  const txtHost = domain ? `_storeverify.${domain}` : "_storeverify";
  const storefrontHost = domain ? `www.${domain}` : "www";
  const normalizedCustomDomain = normalizeStoreDomainInput(domainInput).replace(/^www\./, "");
  const requiredChecksPassed = checks.txt.state === "ok" && checks.cname.state === "ok";

  useEffect(() => {
    if (!normalizedStoreName || !target) {
      setStoreAvailability("idle");
      return;
    }

    let active = true;
    setStoreAvailability("checking");
    const timeoutId = window.setTimeout(async () => {
      try {
        const result = await validateStore(target);
        if (active) {
          setStoreAvailability(result.valid ? "available" : "unavailable");
        }
      } catch {
        if (active) {
          setStoreAvailability("error");
        }
      }
    }, 450);

    return () => {
      active = false;
      window.clearTimeout(timeoutId);
    };
  }, [normalizedStoreName, target, validateStore]);

  useEffect(() => {
    if (!isValidDomain(normalizedCustomDomain)) {
      setCustomDomainAvailability("idle");
      return;
    }

    let active = true;
    setCustomDomainAvailability("checking");
    const timeoutId = window.setTimeout(async () => {
      try {
        const result = await checkDomainAvailability(normalizedCustomDomain);
        if (active) {
          setCustomDomainAvailability(result.available ? "available" : "unavailable");
        }
      } catch {
        if (active) {
          setCustomDomainAvailability("error");
        }
      }
    }, 450);

    return () => {
      active = false;
      window.clearTimeout(timeoutId);
    };
  }, [normalizedCustomDomain, checkDomainAvailability]);

  const continueToDns = async () => {
    const normalized = normalizedCustomDomain;

    if (!normalizedStoreName || !target) {
      setValidationError(copy.enterStoreName);
      return;
    }

    if (!isValidDomain(normalized)) {
      setValidationError(copy.validRootDomain);
      return;
    }

    setValidatingStore(true);
    setValidationError("");

    try {
      const [storeResult, customDomainResult] = await Promise.all([
        validateStore(target),
        checkDomainAvailability(normalized),
      ]);

      if (!storeResult.valid) {
        setValidationError(copy.storeNameTaken);
        return;
      }

      if (!customDomainResult.available) {
        setValidationError(copy.customDomainTaken);
        return;
      }

      setDomain(normalized);
      setDomainInput(normalized);
      setVerificationToken(verificationTokenFor(normalized));
      setChecks(initialChecksFor(copy));
      setStep(2);
    } catch {
      setValidationError(copy.copyFailed);
    } finally {
      setValidatingStore(false);
    }
  };

  const updateCheck = (key: string, next: DomainCheck) => {
    setChecks((current) => ({ ...current, [key]: next }));
  };

  const verifyDomain = async () => {
    if (!domain || !verificationToken || !target || checking) return;

    setStep(3);
    setChecking(true);
    setValidationError("");
    setChecks({
      root: { description: domain, state: "checking", label: copy.checkingLabel },
      txt: { description: `${txtHost} = ${verificationToken}`, state: "checking", label: copy.checkingLabel },
      cname: { description: `${storefrontHost} -> ${target}`, state: "checking", label: copy.checkingLabel },
      resolve: { description: storefrontHost, state: "checking", label: copy.checkingLabel },
      https: { description: `https://${storefrontHost}`, state: "checking", label: copy.checkingLabel },
    });

    try {
      const [rootResult, txtResult, cnameResult, wwwResult] = await Promise.all([
        dnsLookup(domain, "A"),
        dnsLookup(txtHost, "TXT"),
        dnsLookup(storefrontHost, "CNAME"),
        dnsLookup(storefrontHost, "A"),
      ]);

      const rootIps = (rootResult.Answer || [])
        .filter((answer) => answer.type === 1)
        .map((answer) => cleanDnsValue(answer.data));
      updateCheck("root", {
        description: rootIps.length ? `${domain} -> ${rootIps.join(", ")}` : domain,
        state: rootIps.length ? "ok" : "bad",
        label: rootIps.length ? copy.resolves : copy.notResolved,
      });

      const txtValues = (txtResult.Answer || [])
        .filter((answer) => answer.type === 16)
        .map((answer) => cleanDnsValue(answer.data));
      const txtMatches = txtValues.some((value) => value.includes(verificationToken));
      updateCheck("txt", {
        description: `${txtHost} = ${verificationToken}`,
        state: txtMatches ? "ok" : "bad",
        label: txtMatches ? copy.verified : txtValues.length ? copy.mismatch : copy.notFound,
      });

      const cnameValues = (cnameResult.Answer || [])
        .filter((answer) => answer.type === 5)
        .map((answer) => cleanDnsValue(answer.data).toLowerCase());
      const cnameMatches = cnameValues.some((value) => value === target.toLowerCase());
      updateCheck("cname", {
        description: cnameValues.length
          ? `${storefrontHost} -> ${cnameValues.join(", ")}`
          : `${storefrontHost} -> ${target}`,
        state: cnameMatches ? "ok" : "bad",
        label: cnameMatches ? copy.connected : cnameValues.length ? copy.mismatch : copy.notFound,
      });

      const wwwIps = (wwwResult.Answer || [])
        .filter((answer) => answer.type === 1)
        .map((answer) => cleanDnsValue(answer.data));
      updateCheck("resolve", {
        description: wwwIps.length ? `${storefrontHost} -> ${wwwIps.join(", ")}` : storefrontHost,
        state: wwwIps.length ? "ok" : "bad",
        label: wwwIps.length ? copy.resolves : copy.notResolved,
      });

      try {
        await fetch(`https://${storefrontHost}/`, {
          method: "HEAD",
          mode: "no-cors",
          cache: "no-store",
        });
        updateCheck("https", {
          description: `https://${storefrontHost}`,
          state: "ok",
          label: copy.reachable,
        });
      } catch {
        updateCheck("https", {
          description: copy.sslNote,
          state: "skip",
          label: copy.notReady,
        });
      }
    } catch (error) {
      setValidationError(error instanceof Error ? error.message : copy.unableToCheckDomain);
      setChecks((current) =>
        Object.fromEntries(
          Object.entries(current).map(([key, value]) => [
            key,
            value.state === "checking" ? { ...value, state: "bad", label: copy.error } : value,
          ]),
        ),
      );
    } finally {
      setChecking(false);
    }
  };

  const copyValue = async (recordType: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedRecord(recordType);
      window.setTimeout(() => {
        setCopiedRecord((current) => (current === recordType ? null : current));
      }, 2000);
    } catch {
      setValidationError(copy.unableToCheckDomain);
    }
  };

  const stepLabels = [copy.enterDomainStep, copy.dnsSetupStep, copy.verifyStep];

  return (
    <div className="mt-6 overflow-hidden rounded-[18px] border border-[#ECE7F5] bg-white">
      <div className="border-b border-[#ECE7F5] bg-[linear-gradient(135deg,#FBF9FF_0%,#FFFFFF_62%,#F4FAF7_100%)] px-5 py-6 sm:px-7">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7C3AED]">
          {copy.customStorefront}
        </p>
        <h2 className="mt-2 text-[24px] font-semibold tracking-[-0.04em] text-[#212124]">
          {copy.connectTitle}
        </h2>
        <p className="mt-2 max-w-[660px] text-[12px] leading-5 text-[#72727E]">
          {copy.connectDescription}
        </p>
      </div>

      <div className="px-5 pt-6 sm:px-7">
        <div className="grid gap-3 sm:grid-cols-3">
          {stepLabels.map((label, index) => {
            const stepNumber = (index + 1) as 1 | 2 | 3;
            const active = step === stepNumber;
            const complete = step > stepNumber;

            return (
              <div
                key={label}
                className={`flex items-center gap-2 text-[11px] font-semibold ${
                  active || complete ? "text-[#212124]" : "text-[#9A9AA7]"
                }`}
              >
                <span
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-full border ${
                    active
                      ? "border-[#212124] bg-[#212124] text-white"
                      : complete
                        ? "border-[#CDBBFA] bg-[#F4EDFF] text-[#7C3AED]"
                        : "border-[#E3E3E9] bg-white"
                  }`}
                >
                  {complete ? <FiCheck className="h-3.5 w-3.5" /> : stepNumber}
                </span>
                {label}
              </div>
            );
          })}
        </div>
        <div className="mt-5 h-1 overflow-hidden rounded-full bg-[#F0EDF5]">
          <div
            className="h-full rounded-full bg-[#7C3AED] transition-[width] duration-300"
            style={{ width: `${step * 33.333}%` }}
          />
        </div>
      </div>

      <div className="p-5 sm:p-7">
        {step === 1 ? (
          <div>
            <h3 className="text-[16px] font-semibold text-[#212124]">{copy.enterCustomDomain}</h3>
            <p className="mt-2 text-[11px] leading-5 text-[#8B8BA3]">
              {copy.customDomainDescription}
            </p>
            <label className="mt-5 block text-[12px] font-semibold text-[#212124]" htmlFor="custom-store-name">
              {copy.storeName}
            </label>
            <p className="mt-1 text-[11px] leading-5 text-[#8B8BA3]">{copy.storeNameDescription}</p>
            <div className="mt-2 rounded-[12px] border border-[#DED9E8] bg-[#FCFCFD] px-4 focus-within:border-[#9F7AEA]">
              <input
                id="custom-store-name"
                type="text"
                value={storeName}
                onChange={(event) => {
                  setStoreName(slugifyStoreHandle(event.target.value));
                  setValidationError("");
                }}
                placeholder={copy.storeNamePlaceholder}
                className="h-12 w-full bg-transparent text-[14px] font-medium text-[#212124] outline-none placeholder:text-[#B6B6C0]"
              />
            </div>
            {storeAvailability !== "idle" ? (
              <div className="mt-2 min-h-6">
                <span className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-semibold ${availabilityClasses(storeAvailability)}`}>
                  {storeAvailability === "checking"
                    ? copy.checking
                    : storeAvailability === "available"
                      ? copy.storeNameAvailable
                      : storeAvailability === "unavailable"
                        ? copy.storeNameTaken
                        : copy.unableToCheckDomain}
                </span>
              </div>
            ) : null}
            <label className="mt-5 block text-[12px] font-semibold text-[#212124]" htmlFor="custom-domain">
              {copy.customRootDomain}
            </label>
            <div className="mt-2 rounded-[12px] border border-[#DED9E8] bg-[#FCFCFD] px-4 focus-within:border-[#9F7AEA]">
              <input
                id="custom-domain"
                type="text"
                value={domainInput}
                onChange={(event) => {
                  setDomainInput(event.target.value);
                  setValidationError("");
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") void continueToDns();
                }}
                placeholder={copy.domainPlaceholder}
                className="h-12 w-full bg-transparent text-[14px] font-medium text-[#212124] outline-none placeholder:text-[#B6B6C0]"
              />
            </div>
            {customDomainAvailability !== "idle" ? (
              <div className="mt-2 min-h-6">
                <span className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-semibold ${availabilityClasses(customDomainAvailability)}`}>
                  {customDomainAvailability === "checking"
                    ? copy.checking
                    : customDomainAvailability === "available"
                      ? copy.customDomainAvailable
                      : customDomainAvailability === "unavailable"
                        ? copy.customDomainTaken
                        : copy.unableToCheckDomain}
                </span>
              </div>
            ) : null}
            <div className="mt-7 flex justify-end">
              <button
                type="button"
                onClick={() => void continueToDns()}
                disabled={validatingStore || storeAvailability === "checking" || customDomainAvailability === "checking"}
                className="inline-flex items-center gap-2 rounded-full bg-[#7C3AED] px-5 py-3 text-[12px] font-semibold text-white shadow-[0_12px_28px_rgba(124,58,237,0.24)] transition hover:bg-[#6D28D9]"
              >
                {validatingStore ? copy.validatingStore : copy.continue} <FiArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div>
            <h3 className="text-[16px] font-semibold text-[#212124]">{copy.configureDns}</h3>
            <p className="mt-2 text-[11px] leading-5 text-[#8B8BA3]">
              {copy.configureDnsDescription}
            </p>
            <div className="mt-4 rounded-[12px] border border-[#D8C6FF] bg-[#F7F3FF] px-4 py-3 text-[11px] leading-5 text-[#5B3DA8]">
              {copy.storefrontRemains} <strong>https://{storefrontHost}</strong>. {copy.cnameValue} <strong>{target}</strong> {copy.platformDestination}
            </div>
            <div className="mt-5 overflow-hidden rounded-[14px] border border-[#E6E3EB]">
              <div className="grid gap-3 bg-[#F8F7FA] px-4 py-3 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#72727E] sm:grid-cols-[74px_220px_1fr_auto]">
                <span>{copy.type}</span>
                <span>{copy.recordName}</span>
                <span>{copy.pointsTo}</span>
                <span className="sr-only">Action</span>
              </div>
              {[
                { type: "TXT", host: txtHost, value: verificationToken },
                { type: "CNAME", host: storefrontHost, value: target },
              ].map((record) => (
                <div
                  key={record.type}
                  className="grid gap-3 border-t border-[#ECEAF0] px-4 py-4 sm:grid-cols-[74px_220px_1fr_auto] sm:items-center"
                >
                  <strong className="text-[11px] text-[#212124]">{record.type}</strong>
                  <code className="break-all rounded-lg bg-[#F4F3F7] px-3 py-2 text-[11px] text-[#4F4F59]">{record.host}</code>
                  <code className="break-all rounded-lg bg-[#F4F3F7] px-3 py-2 text-[11px] text-[#4F4F59]">{record.value}</code>
                  <button
                    type="button"
                    onClick={() => void copyValue(record.type, record.value)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#EEECF2] px-3 py-2 text-[10px] font-semibold text-[#4F4F59] hover:bg-[#E5E1EB]"
                  >
                    {copiedRecord === record.type ? (
                      <FiCheck className="h-3.5 w-3.5" />
                    ) : (
                      <FiCopy className="h-3.5 w-3.5" />
                    )} {copiedRecord === record.type ? copy.copied : copy.copy}
                  </button>
                </div>
              ))}
            </div>
            <p className="mt-2 text-[10px] leading-4 text-[#8B8BA3]">
              {copy.dnsProviderHint}
            </p>
            <div className="mt-4 rounded-[12px] border border-[#F0DDA6] bg-[#FFF9E8] px-4 py-3 text-[11px] leading-5 text-[#6D5721]">
              {copy.dnsPropagation}
            </div>
            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => setStep(1)} className="inline-flex items-center justify-center gap-2 rounded-full border border-[#DED9E8] px-5 py-3 text-[12px] font-semibold text-[#4F4F59]">
                <FiArrowLeft className="h-3.5 w-3.5" /> {copy.back}
              </button>
              <button type="button" onClick={() => void verifyDomain()} disabled={!target} className="inline-flex items-center justify-center gap-2 rounded-full bg-[#7C3AED] px-5 py-3 text-[12px] font-semibold text-white shadow-[0_12px_28px_rgba(124,58,237,0.24)] disabled:cursor-not-allowed disabled:opacity-50">
                {copy.verifyDns} <FiArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : null}

        {step === 3 ? (
          <div>
            <h3 className="text-[16px] font-semibold text-[#212124]">{copy.verificationResults}</h3>
            <p className="mt-2 text-[11px] leading-5 text-[#8B8BA3]">{copy.verificationResultsDescription}</p>
            <div className="mt-5 overflow-hidden rounded-[14px] border border-[#E6E3EB]">
              {[
                ["root", copy.rootDomainExists, false],
                ["txt", copy.txtOwnership, true],
                ["cname", copy.exactCnameRouting, true],
                ["resolve", copy.wwwResolves, false],
                ["https", copy.httpsReachable, false],
              ].map(([key, label, required], index) => {
                const check = checks[String(key)];
                return (
                  <div key={String(key)} className={`flex items-center justify-between gap-4 px-4 py-4 ${index ? "border-t border-[#ECEAF0]" : ""}`}>
                    <div className="min-w-0">
                      <p className="text-[12px] font-semibold text-[#212124]">
                        {index + 1}. {label} {required ? <span className="text-[#7C3AED]">({copy.required})</span> : null}
                      </p>
                      <p className="mt-1 break-all font-mono text-[10px] leading-4 text-[#858590]">{check.description}</p>
                    </div>
                    <span className={`shrink-0 rounded-full px-3 py-1.5 text-[10px] font-semibold ${statusClasses(check.state)}`}>{check.label}</span>
                  </div>
                );
              })}
            </div>

            {!checking ? (
              <div className={`mt-4 rounded-[12px] border px-4 py-3 text-[11px] font-medium leading-5 ${requiredChecksPassed ? "border-[#CBEAD8] bg-[#EAF8F0] text-[#17663C]" : "border-[#F0CFCB] bg-[#FFF0EF] text-[#9B2D23]"}`}>
                {requiredChecksPassed
                  ? copy.requiredChecksPassed
                  : copy.requiredChecksFailed}
              </div>
            ) : null}

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => setStep(2)} disabled={checking || saving} className="inline-flex items-center justify-center gap-2 rounded-full border border-[#DED9E8] px-5 py-3 text-[12px] font-semibold text-[#4F4F59] disabled:opacity-50">
                <FiArrowLeft className="h-3.5 w-3.5" /> {copy.dnsRecords}
              </button>
              <button type="button" onClick={() => void verifyDomain()} disabled={checking || saving} className="inline-flex items-center justify-center gap-2 rounded-full border border-[#CDBBFA] bg-[#F4EDFF] px-5 py-3 text-[12px] font-semibold text-[#7C3AED] disabled:opacity-50">
                <FiRefreshCw className={`h-3.5 w-3.5 ${checking ? "animate-spin" : ""}`} /> {checking ? copy.checking : copy.verifyAgain}
              </button>
              <button type="button" onClick={() => void onConnect({ customDomain: storefrontHost, storeDomain: target, verificationToken })} disabled={!requiredChecksPassed || checking || saving} className="inline-flex items-center justify-center gap-2 rounded-full bg-[#212124] px-5 py-3 text-[12px] font-semibold text-white shadow-[0_12px_28px_rgba(33,33,36,0.18)] disabled:cursor-not-allowed disabled:opacity-40">
                {saving ? copy.connecting : copy.connectDomain} <FiArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : null}

        {validationError || saveError ? (
          <p className="mt-4 text-right text-[11px] font-medium text-[#B42318]">{validationError || saveError}</p>
        ) : null}
      </div>
    </div>
  );
}
