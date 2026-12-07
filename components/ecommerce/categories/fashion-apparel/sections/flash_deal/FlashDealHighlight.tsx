"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Clock3, Star, Tag } from "lucide-react";
import { A11y, Navigation } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import SafeImage from "@/components/common/SafeImage";
import type { FashionSectionProps } from "../../types";
import { getCountdownParts, useFlashDealSection, ZERO_PARTS, type FlashDealProduct } from "./flash-deal-data";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/a11y";

function HighlightCountdown({ endsAt }: { endsAt: string | null }) {
	const [nowMs, setNowMs] = useState<number | null>(null);
	const endTime = endsAt ? new Date(endsAt).getTime() : NaN;
	const hasDeadline = Number.isFinite(endTime);
	const countdown = nowMs === null ? ZERO_PARTS : getCountdownParts(endsAt, nowMs);
	const expired = hasDeadline && nowMs !== null && nowMs >= endTime;

	useEffect(() => {
		if (!hasDeadline) return;
		const initialTimer = window.setTimeout(() => setNowMs(Date.now()), 0);
		const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
		return () => {
			window.clearTimeout(initialTimer);
			window.clearInterval(timer);
		};
	}, [endsAt, hasDeadline]);

	if (!hasDeadline) return null;

	return (
		<div className="flex flex-wrap items-center gap-3" aria-label="Flash deal time remaining">
			<div className="mr-1 flex items-center gap-2 text-sm font-medium text-primary-body">
				<Clock3 className="size-4 text-primary-blue" aria-hidden="true" />
				<span>{expired ? "Offer ended" : "Ends in"}</span>
			</div>
			<div role="timer" aria-live="off" className="flex gap-2">
				{[["Days", countdown.days], ["Hours", countdown.hours], ["Min", countdown.minutes], ["Sec", countdown.seconds]].map(([label, value]) => (
					<div key={label} className="min-w-14 rounded-lg bg-primary-blue px-2 py-2 text-center text-white shadow-sm">
						<div className="text-base font-semibold leading-none tabular-nums">{value}</div>
						<div className="mt-1.5 text-[12px] font-medium leading-none text-white/80">{label}</div>
					</div>
				))}
			</div>
		</div>
	);
}

function ProductRating({ product }: { product: FlashDealProduct }) {
	if (product.rating === null || product.reviews === 0) return null;
	return (
		<div className="flex items-center gap-1.5 text-sm font-medium text-primary-body" aria-label={`${product.rating.toFixed(1)} out of 5, ${product.reviews} reviews`}>
			<Star className="size-4 fill-primary-blue text-primary-blue" aria-hidden="true" />
			<span>{product.rating.toFixed(1)} ({product.reviews})</span>
		</div>
	);
}

function SingleDealSpotlight({ product, formatPrice }: { product: FlashDealProduct; formatPrice: (value: number) => string }) {
	const saving = Math.max(0, product.originalPrice - product.price);

	return (
		<div className="relative overflow-hidden rounded-2xl border border-primary-blue/10 bg-primary-blue/5">
			<div className="absolute inset-y-0 left-0 z-20 w-1 bg-primary-blue" aria-hidden="true" />
			<div className="grid md:grid-cols-[minmax(0,0.9fr)_minmax(300px,1.1fr)] md:items-stretch">
				<div className="order-2 flex min-w-0 flex-col justify-center p-6 md:order-1 md:p-8 lg:p-10">
					<div className="flex flex-wrap items-center gap-2">
						<span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-medium text-primary-blue shadow-sm">
							<Tag className="size-4" aria-hidden="true" />
							{product.discountPercent > 0 ? `${product.discountPercent}% off` : "Limited deal"}
						</span>
						<span className="text-sm font-medium text-primary-body">{product.brand || product.category}</span>
					</div>
					<h3 className="mt-5 max-w-xl text-2xl font-semibold leading-tight text-primary-black md:text-3xl">{product.name}</h3>
					<div className="mt-4"><ProductRating product={product} /></div>
					<div className="mt-6 flex flex-wrap items-end gap-x-3 gap-y-1">
						<span className="text-3xl font-semibold text-primary-black">{formatPrice(product.price)}</span>
						{saving > 0 ? <del className="pb-1 text-base font-medium text-primary-body">{formatPrice(product.originalPrice)}</del> : null}
					</div>
					{saving > 0 ? <p className="mt-2 text-sm font-medium text-primary-blue">You save {formatPrice(saving)}</p> : null}
					<div className="mt-7 flex flex-wrap items-center gap-4">
						<Link href={product.url} className="inline-flex items-center gap-2 rounded-lg bg-primary-blue px-6 py-3 text-sm font-medium text-white transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-blue">
							Shop this deal<ArrowRight className="size-4" aria-hidden="true" />
						</Link>
						{product.quantity > 0 ? <span className="text-sm font-medium text-primary-body">Only {product.quantity} left in stock</span> : null}
					</div>
				</div>
				<Link href={product.url} aria-label={product.name} className="group order-1 relative block min-h-64 overflow-hidden bg-white md:order-2 md:min-h-[360px]">
					<SafeImage unoptimized src={product.image} fallbackSrc="/images/placeholder.jpg" alt={product.name} fill loading="lazy" sizes="(min-width: 1024px) 50vw, (min-width: 768px) 45vw, 100vw" className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]" />
					<div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-primary-blue/5 to-transparent" />
				</Link>
			</div>
		</div>
	);
}

function DealCard({ product, formatPrice }: { product: FlashDealProduct; formatPrice: (value: number) => string }) {
	const saving = Math.max(0, product.originalPrice - product.price);
	return (
		<article className="h-full overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:-translate-y-0.5 hover:shadow-md">
			<Link href={product.url} className="group flex h-full flex-col focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary-blue">
				<div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
					<SafeImage unoptimized src={product.image} fallbackSrc="/images/placeholder.jpg" alt={product.name} fill loading="lazy" sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-300 motion-safe:group-hover:scale-105" />
					{product.discountPercent > 0 ? <span className="absolute left-3 top-3 rounded-full bg-primary-blue px-3 py-1.5 text-sm font-medium text-white">-{product.discountPercent}%</span> : null}
				</div>
				<div className="flex flex-1 flex-col p-5">
					<span className="text-sm font-medium text-primary-body">{product.brand || product.category}</span>
					<h3 className="mt-2 line-clamp-2 text-base font-medium text-primary-black">{product.name}</h3>
					<div className="mt-3"><ProductRating product={product} /></div>
					<div className="mt-auto flex flex-wrap items-baseline gap-2 pt-5">
						<span className="text-xl font-semibold text-primary-black">{formatPrice(product.price)}</span>
						{saving > 0 ? <del className="text-sm font-medium text-primary-body">{formatPrice(product.originalPrice)}</del> : null}
					</div>
				</div>
			</Link>
		</article>
	);
}

function HighlightSkeleton({ multiple }: { multiple: boolean }) {
	return (
		<section className="section my-14" aria-busy="true" aria-label="Loading flash deals">
			<div className="rounded-20 border border-gray-200 bg-white p-6 md:p-8">
				<div className="mb-7 flex flex-wrap items-center justify-between gap-5">
					<div className="space-y-3"><div className="h-8 w-52 animate-pulse rounded bg-gray-200" /><div className="h-4 w-80 max-w-full animate-pulse rounded bg-gray-100" /></div>
					<div className="h-14 w-72 max-w-full animate-pulse rounded-lg bg-gray-100" />
				</div>
				{multiple ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 3 }).map((_, index) => <div key={index} className="h-80 animate-pulse rounded-xl bg-gray-100" />)}</div> : <div className="grid overflow-hidden rounded-2xl bg-gray-50 md:grid-cols-2"><div className="h-80 animate-pulse bg-gray-100" /><div className="h-80 animate-pulse bg-gray-200" /></div>}
			</div>
		</section>
	);
}

export default function FlashDealHighlight(props: FashionSectionProps) {
	const { products, endsAt, loading, enabled, itemsAllow, heading, subheading, buttonText, buttonLink, formatPrice } = useFlashDealSection(props);
	const navigationId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
	const previousId = `flash-highlight-prev-${navigationId}`;
	const nextId = `flash-highlight-next-${navigationId}`;

	if (!enabled) return null;
	if (loading) return <HighlightSkeleton multiple={itemsAllow > 1} />;
	if (products.length === 0) return null;
	const multipleProducts = products.length > 1;

	return (
		<section data-storefront-section="fashion-apparel-flash-deal-highlight" className="section my-14">
			<div className="rounded-20 border border-gray-200 bg-white p-6 shadow-[0_12px_36px_rgba(15,23,42,0.04)] md:p-8">
				<div className="mb-7 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
					<div className="max-w-2xl">
						<div className="mb-2 flex items-center gap-2 text-sm font-medium text-primary-blue"><span className="size-2 rounded-full bg-primary-blue" />Limited-time offer</div>
						<h2 className="text-2xl font-semibold text-primary-black">{heading}</h2>
						{subheading ? <p className="mt-2 text-base font-medium text-primary-body">{subheading}</p> : null}
					</div>
					<HighlightCountdown endsAt={endsAt} />
				</div>

				{multipleProducts ? (
					<div className="min-w-0 overflow-hidden">
						<Swiper modules={[Navigation, A11y]} spaceBetween={20} slidesPerView={1.08} breakpoints={{ 640: { slidesPerView: 2 }, 1024: { slidesPerView: Math.min(products.length, 3) } }} loop={false} watchOverflow watchSlidesProgress navigation={{ prevEl: `#${previousId}`, nextEl: `#${nextId}`, addIcons: false }} a11y={{ containerMessage: heading, containerRoleDescriptionMessage: "carousel", prevSlideMessage: "Previous deals", nextSlideMessage: "Next deals", slideLabelMessage: "Deal {{index}} of {{slidesLength}}" }}>
							{products.map((product) => <SwiperSlide key={product.id} className="!h-auto"><DealCard product={product} formatPrice={formatPrice} /></SwiperSlide>)}
						</Swiper>
					</div>
				) : <SingleDealSpotlight product={products[0]} formatPrice={formatPrice} />}

				<div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-gray-200 pt-5">
					<Link href={buttonLink} className="inline-flex items-center gap-2 text-sm font-medium text-primary-blue transition hover:opacity-80">{buttonText}<ArrowRight className="size-4" aria-hidden="true" /></Link>
					{multipleProducts ? <div className="flex items-center gap-2">
						<button id={previousId} type="button" aria-label="Previous deals" className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-gray-200 text-primary-black transition hover:border-primary-blue hover:text-primary-blue disabled:cursor-not-allowed disabled:opacity-30"><ChevronLeft className="size-5" /></button>
						<button id={nextId} type="button" aria-label="Next deals" className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-gray-200 text-primary-black transition hover:border-primary-blue hover:text-primary-blue disabled:cursor-not-allowed disabled:opacity-30"><ChevronRight className="size-5" /></button>
					</div> : null}
				</div>
			</div>
		</section>
	);
}
