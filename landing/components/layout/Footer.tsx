"use client";

import Image from "next/image";
import easycomLogo from "../../public/brand/easycom-logo-white.png";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LandingLanguage } from "../../shared/lib/landing-language";
import { useLandingLanguage } from "../../shared/lib/use-landing-language";
import { toStaticHref } from "../../shared/lib/static-export";
import type { LandingBrandSettings } from "../../shared/lib/landing-settings";

type FooterProps = {
  initialLanguage: LandingLanguage;
  initialBrandSettings: LandingBrandSettings | null;
};

export default function Footer({ initialLanguage, initialBrandSettings }: FooterProps) {
  const language = useLandingLanguage(initialLanguage);
  const isHome = usePathname() === "/";
  const brandLabel = String(initialBrandSettings?.brand_label || "Easycom").trim();
  const brandLogo = initialBrandSettings?.white_logo_url || initialBrandSettings?.dark_logo_url || easycomLogo;
  const copyrightText = String(initialBrandSettings?.copyright || "").trim();
  const links = [
    { label: language === "bn" ? "শর্তাবলি" : "Terms", href: "https://wa.me/8801763608800?text=" + encodeURIComponent("Please share your terms of service.") },
    { label: language === "bn" ? "গোপনীয়তা নীতি" : "Privacy policy", href: "https://wa.me/8801763608800?text=" + encodeURIComponent("Please share your privacy policy.") },
    { label: language === "bn" ? "যোগাযোগ করুন" : "Contact us", href: isHome ? "#support" : toStaticHref("/#support") },
  ];

  return (
    <footer className="bg-[#0D0C12] px-6 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-10 text-white sm:px-10 sm:pt-12 lg:px-12 lg:pb-9">
      <div className="mx-auto max-w-[1184px]">
        <div className="flex flex-col items-start justify-between gap-7 sm:flex-row sm:items-center">
          <Link href={toStaticHref("/")} aria-label={brandLabel} className="inline-flex items-center gap-3 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
            <Image
              src={brandLogo}
              alt={brandLabel + " logo"}
              width={180}
              height={42}
              className="h-10 w-auto max-w-[180px] object-contain"
              unoptimized
            />
          </Link>
          <nav aria-label={language === "bn" ? "আইনি তথ্য ও যোগাযোগ" : "Legal and contact"}>
            <ul className="flex flex-wrap items-center gap-x-7 gap-y-3 sm:gap-x-8">
              {links.map((link) => (
                <li key={link.label}>
                  <a href={link.href} target={link.href.startsWith("https:") ? "_blank" : undefined} rel={link.href.startsWith("https:") ? "noreferrer" : undefined} className="rounded-sm text-sm leading-6 text-[#A49DAD] transition hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:text-base">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-8 border-t border-white/10 pt-6 sm:mt-9">
          <p className="text-sm leading-6 text-[#8F879C]">
            {copyrightText || (language === "bn" ? "© " + new Date().getFullYear().toLocaleString("bn-BD", { useGrouping: false }) + " " + brandLabel + ". সর্বস্বত্ব সংরক্ষিত।" : "© " + new Date().getFullYear() + " " + brandLabel + ". All rights reserved.")}
          </p>
        </div>
      </div>
    </footer>
  );
}
