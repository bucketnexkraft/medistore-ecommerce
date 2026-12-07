import Link from "next/link";
import { toStaticHref } from "../../shared/lib/static-export";

type LandingHeaderProps = {
  storeHref?: string;
  pricingHref?: string;
};

export default function LandingHeader({
  storeHref = toStaticHref("/themes"),
  pricingHref = toStaticHref("/#pricing"),
}: LandingHeaderProps) {
  return (
    <header className="landing-shell">
      <div className="flex items-center justify-between gap-4 rounded-[20px] border border-white/10 bg-[#121826] px-5 py-4 text-white shadow-[0_18px_45px_rgba(15,23,42,0.18)]">
        <Link href={toStaticHref("/")} className="text-lg font-semibold tracking-tight">
          e-Nex
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3">
          <Link
            href={storeHref}
            className="rounded-full px-3 py-2 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            Store
          </Link>
          <Link
            href={pricingHref}
            className="rounded-full px-3 py-2 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            Pricing
          </Link>
          <Link
            href={toStaticHref("/login")}
            className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#121826] transition hover:bg-white/90"
          >
            Sign In
          </Link>
        </nav>
      </div>
    </header>
  );
}
