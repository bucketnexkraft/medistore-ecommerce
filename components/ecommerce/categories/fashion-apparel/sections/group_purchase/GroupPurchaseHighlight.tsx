"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Users } from "lucide-react";
import SafeImage from "@/components/common/SafeImage";
import { fetchStorefrontJson } from "@/lib/storefront-api-cache";
import { useAmount } from "@/lib/amount";
import type { FashionSectionProps } from "../../types";

type Product = { id: string; name: string; thumbnail: string; price: number; originalPrice: number; category: string; brand: string };
type Deal = { discountType: string; discountAmount: number; discountValue: number; discountedPrice: number; minimumUsers: number };
type ActiveGroup = { id: string; minimumUsers: number; joinedCount: number };
type Card = { product: Product; deal: Deal; activeGroup: ActiveGroup | null };
const FALLBACK_IMAGE = "/images/placeholder.jpg";
const record = (value: unknown): Record<string, unknown> => value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
const text = (value: unknown, fallback = "") => String(value ?? "").trim() || fallback;
const number = (value: unknown, fallback = 0) => Number.isFinite(Number(value)) ? Number(value) : fallback;
const present = (value: unknown) => text(value) !== "";
const category = (value: unknown) => typeof value === "string" ? value : text(record(value).name);

function normalizeCard(value: unknown): Card | null {
	const item = record(value); const sourceProduct = record(item.product); const sourceDeal = record(item.group_purchase); const sourceGroup = item.active_group ? record(item.active_group) : null;
	const id = text(sourceProduct.id); if (!id) return null;
	return { product: { id, name: text(sourceProduct.name, "Group purchase product"), thumbnail: text(sourceProduct.thumbnail, FALLBACK_IMAGE), price: number(sourceProduct.price), originalPrice: number(sourceProduct.original_price ?? sourceProduct.price), category: category(sourceProduct.category), brand: text(sourceProduct.brand) }, deal: { discountType: text(sourceDeal.discount_type, "percent"), discountAmount: number(sourceDeal.discount_amount), discountValue: number(sourceDeal.discount_value), discountedPrice: number(sourceDeal.discounted_price ?? sourceProduct.price), minimumUsers: Math.max(2, number(sourceDeal.minimum_users, 2)) }, activeGroup: sourceGroup && text(sourceGroup.id) ? { id: text(sourceGroup.id), minimumUsers: Math.max(2, number(sourceGroup.minimum_users ?? sourceDeal.minimum_users, 2)), joinedCount: Math.max(0, number(sourceGroup.joined_count)) } : null };
}

function Progress({ joined, target, dark = false }: { joined: number; target: number; dark?: boolean }) {
	const percent = Math.min(joined / target * 100, 100);
	return <div className="mt-4"><div className={`mb-2 flex justify-between text-xs font-medium ${dark ? "text-white/60" : "text-primary-body"}`}><span>{joined} of {target} people joined</span><span>{Math.round(percent)}%</span></div><div className={`h-1.5 overflow-hidden rounded-full ${dark ? "bg-white/15" : "bg-gray-200"}`}><div className="h-full rounded-full bg-theme-coral" style={{ width: `${percent}%` }} /></div></div>;
}

export default function GroupPurchaseHighlight({ section, host, demoOnly }: FashionSectionProps) {
	const { formatAmount } = useAmount();
	const config = record(section.config); const content = record(config.content); const configuredData = record(config.data); const data = Object.keys(configuredData).length ? configuredData : config; const configuredFilter = record(data.filter); const filter = Object.keys(configuredFilter).length ? configuredFilter : record(config.filter);
	const dataModel = text(data.data_model ?? config.data_model, "products").toLowerCase(); const itemsAllow = Math.max(1, Math.min(24, Math.trunc(number(data.items_allow ?? config.items_allow, 8)) || 8));
	const categoryFilter = text(filter.category_id); const brandFilter = text(filter.brand_id); const minPrice = text(filter.min_price); const maxPrice = text(filter.max_price); const stock = text(filter.in_stock); const sort = text(filter.sort_by); const demandTag = text(filter.demand_tag);
	const [cards, setCards] = useState<Card[]>([]); const [loading, setLoading] = useState(dataModel === "products");

	useEffect(() => {
		if (dataModel !== "products") return;
		let active = true; const params = new URLSearchParams({ limit: "24" });
		if (demoOnly) params.set("is_demo", "1"); if (present(categoryFilter)) params.set("category_id", categoryFilter); if (present(brandFilter)) params.set("brand_id", brandFilter); if (present(minPrice)) params.set("min_price", minPrice); if (present(maxPrice)) params.set("max_price", maxPrice); if (present(stock)) params.set("in_stock", stock); if (present(sort)) params.set("sort_by", sort); if (present(demandTag)) params.set("demand_tag", demandTag.toLowerCase());
		fetchStorefrontJson<{ data?: { cards?: unknown[] } }>(`/landing/group-purchases?${params.toString()}`, host).then((result) => { if (active) setCards((Array.isArray(result?.data?.cards) ? result.data.cards : []).map(normalizeCard).filter((card): card is Card => Boolean(card))); }).catch(() => { if (active) setCards([]); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; };
	}, [brandFilter, categoryFilter, dataModel, demoOnly, demandTag, host, maxPrice, minPrice, sort, stock]);

	const deals = [...cards].filter((card) => !(Number.isFinite(Number(minPrice)) && present(minPrice) && card.product.price < Number(minPrice)) && !(Number.isFinite(Number(maxPrice)) && present(maxPrice) && card.product.price > Number(maxPrice))).sort((a, b) => sort.replace(/_/g, "-").toLowerCase() === "price-low-high" ? a.deal.discountedPrice - b.deal.discountedPrice : sort.replace(/_/g, "-").toLowerCase() === "price-high-low" ? b.deal.discountedPrice - a.deal.discountedPrice : sort.replace(/_/g, "-").toLowerCase() === "name-z-a" ? b.product.name.localeCompare(a.product.name) : sort.replace(/_/g, "-").toLowerCase() === "name-a-z" || sort.toLowerCase() === "name-asc" ? a.product.name.localeCompare(b.product.name) : 0).slice(0, itemsAllow);
	const heading = text(content.heading ?? content.title ?? config.heading, text(section.title, "Collective picks")); const subheading = text(content.subheading ?? content.sub_title ?? config.subheading, "A better price is waiting for your people.");
	if (dataModel !== "products") return null;
	if (loading) return <section className="section my-14" aria-busy="true"><div className="grid animate-pulse gap-5 rounded-[2rem] bg-[#f6f3ef] p-5 lg:grid-cols-2"><div className="min-h-72 rounded-3xl bg-white" /><div className="min-h-96 rounded-3xl bg-white" /></div></section>;
	if (!deals.length) return <section data-storefront-section="fashion-apparel-group-purchase-highlight" className="section my-14"><div className="rounded-[2rem] bg-[#f6f3ef] px-6 py-14 text-center text-sm text-primary-body">No group purchase deals found right now.</div></section>;
	const featured = deals[0]; const remaining = deals.slice(1); const target = featured.activeGroup?.minimumUsers || featured.deal.minimumUsers; const joined = featured.activeGroup?.joinedCount || 0; const featuredHref = featured.activeGroup ? `/group-purchase?group=${encodeURIComponent(featured.activeGroup.id)}` : `/group-purchase?product=${encodeURIComponent(featured.product.id)}`; const saving = featured.deal.discountType === "fixed" ? `Save ${formatAmount(featured.deal.discountValue)}` : `Save ${featured.deal.discountAmount}%`;
	return <section data-storefront-section="fashion-apparel-group-purchase-highlight" className="section my-14"><div className="overflow-hidden rounded-[2rem] bg-[#f6f3ef] p-4 shadow-[0_16px_40px_rgba(15,23,42,0.06)] sm:p-6 lg:p-8">
		<div className="mb-6 border-b border-primary-black/10 pb-6"><h2 className="text-3xl font-semibold tracking-tight text-primary-black md:text-4xl">{heading}</h2><p className="mt-3 max-w-xl text-sm text-primary-body md:text-base">{subheading}</p></div>
		<div className="grid gap-4 lg:grid-cols-[minmax(0,.78fr)_minmax(0,1.22fr)] lg:gap-6"><div className="flex flex-col justify-between rounded-3xl bg-white p-6 md:p-8"><span className="inline-flex w-fit items-center gap-2 rounded-full bg-theme-coral px-3 py-1.5 text-xs font-bold text-white"><Users className="size-4" />{saving}</span><div className="mt-8"><p className="text-sm font-medium text-primary-body">{featured.product.brand || featured.product.category || "Group purchase"}</p><div className="mt-4 flex items-end gap-3"><span className="text-2xl font-bold text-primary-black">{formatAmount(featured.deal.discountedPrice)}</span>{featured.product.originalPrice > featured.deal.discountedPrice ? <del className="pb-1 text-sm text-primary-body">{formatAmount(featured.product.originalPrice)}</del> : null}</div><Progress joined={joined} target={target} /><Link href={featuredHref} className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary-black px-5 py-3 text-sm font-bold text-white transition hover:bg-theme-coral">{featured.activeGroup ? "Join the group" : "Start the group"}<ArrowRight className="size-4" /></Link></div></div>
			<article className="group relative min-h-[430px] overflow-hidden rounded-3xl bg-[#e8e4db] md:min-h-[490px]"><SafeImage unoptimized src={featured.product.thumbnail} fallbackSrc={FALLBACK_IMAGE} alt={featured.product.name} fill sizes="(min-width: 1024px) 65vw, 100vw" className="object-cover transition duration-700 group-hover:scale-[1.04]" /><div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/5 to-transparent" /><div className="absolute inset-x-0 bottom-0 p-5 text-white md:p-7"><Link href={featuredHref} className="block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"><h3 className="max-w-xl text-2xl font-semibold leading-tight md:text-3xl">{featured.product.name}</h3></Link></div></article></div>
		{remaining.length ? <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{remaining.map((card) => { const cardTarget = card.activeGroup?.minimumUsers || card.deal.minimumUsers; const cardJoined = card.activeGroup?.joinedCount || 0; const href = card.activeGroup ? `/group-purchase?group=${encodeURIComponent(card.activeGroup.id)}` : `/group-purchase?product=${encodeURIComponent(card.product.id)}`; const cardSaving = card.deal.discountType === "fixed" ? `Save ${formatAmount(card.deal.discountValue)}` : `Save ${card.deal.discountAmount}%`; return <article key={card.product.id} className="group flex min-w-0 gap-3 rounded-2xl bg-white p-3 transition hover:-translate-y-0.5"><Link href={href} className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-gray-100"><SafeImage unoptimized src={card.product.thumbnail} fallbackSrc={FALLBACK_IMAGE} alt={card.product.name} fill sizes="96px" className="object-cover transition duration-300 group-hover:scale-105" /></Link><div className="min-w-0 flex flex-1 flex-col"><div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wide text-theme-coral"><span className="truncate">{cardSaving}</span><Users className="size-3.5 shrink-0 text-primary-black" /></div><Link href={href} className="mt-1 line-clamp-2 text-sm font-semibold leading-snug text-primary-black hover:text-theme-coral">{card.product.name}</Link><div className="mt-auto flex items-baseline justify-between gap-2"><span className="font-bold text-primary-black">{formatAmount(card.deal.discountedPrice)}</span><span className="text-[11px] text-primary-body">{cardJoined}/{cardTarget} joined</span></div></div></article>; })}</div> : null}
	</div></section>;
}

