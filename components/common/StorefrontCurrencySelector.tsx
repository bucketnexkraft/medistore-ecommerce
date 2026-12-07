"use client";

import { useCurrency } from "@/components/providers/CurrencyProvider";

export default function StorefrontCurrencySelector({ dark = false }: { dark?: boolean }) {
	const { selectedCurrency } = useCurrency();
	const text = dark ? "text-white" : "text-[#242424]";
	const border = dark ? "border-white/70" : "border-[#d8d8d8]";

	return (
		<span aria-label="Currency" className={`inline-flex items-center rounded-md border px-3 py-1.5 text-sm ${text} ${border}`}>
			{selectedCurrency.label}
		</span>
	);
}
