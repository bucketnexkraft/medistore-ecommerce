"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { fetchStorefrontJson } from "@/lib/storefront-api-cache";
import type { FashionSectionProps } from "../../types";
import { FALLBACK_BRAND_IMAGE } from "./brand-showcase-data";

type Brand = {
	id: string;
	name: string;
	slug: string;
	image: string;
	productsCount: number;
	status?: string | number | boolean;
	featured?: boolean;
	createdAt?: string;
	url: string;
};

type BrandResponse = { brands?: unknown[] };

type BrandLogoProps = {
	brand: Brand;
	duplicate?: boolean;
};

type MarqueeStyle = CSSProperties & {
	"--brand-marquee-duration": string;
	"--brand-marquee-mobile-duration": string;
};

const MIN_MARQUEE_ITEMS = 24;
const DESKTOP_SECONDS_PER_ITEM = 3;
const MOBILE_SECONDS_PER_ITEM = 2.5;

const asRecord = (value: unknown): Record<string, unknown> =>
	value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};

const textValue = (value: unknown, fallback: string) => {
	const normalized = String(value ?? "").trim();
	return normalized || fallback;
};

const hasValue = (value: unknown) => String(value ?? "").trim() !== "";

const toBoolean = (value: unknown) => {
	if (typeof value === "boolean") return value;
	return ["1", "true", "yes", "on", "featured"].includes(String(value ?? "").trim().toLowerCase());
};

const normalizeSort = (value: unknown) => {
	const sort = String(value ?? "").trim().toLowerCase().replace(/_/g, "-");
	const aliases: Record<string, string> = {
		alpha: "name-asc",
		alphabetical: "name-asc",
		name: "name-asc",
		popular: "products-desc",
		products: "products-desc",
		"products-count": "products-desc",
		latest: "newest",
	};
	return aliases[sort] || sort || "products-desc";
};

function normalizeBrand(value: unknown): Brand | null {
	const item = asRecord(value);
	const id = textValue(item.id, textValue(item.slug, ""));
	const name = textValue(item.name, textValue(item.title, "Brand"));
	const slug = textValue(item.slug, "");
	const image = textValue(item.image, FALLBACK_BRAND_IMAGE);
	if (!id) return null;

	return {
		id,
		name,
		slug,
		image: /^(?:https?:\/\/[^/]+)?\/images\/placeholder\.jpg(?:[?#].*)?$/i.test(image)
			? FALLBACK_BRAND_IMAGE
			: image,
		productsCount: Number(item.products_count ?? item.productsCount ?? 0) || 0,
		status: item.status as Brand["status"],
		featured: item.featured === undefined && item.is_featured === undefined
			? undefined
			: toBoolean(item.featured ?? item.is_featured),
		createdAt: textValue(item.created_at ?? item.createdAt, ""),
		url: textValue(item.url, slug ? `/products?brand=${encodeURIComponent(slug)}` : "/products"),
	};
}

function sortBrands(brands: Brand[], sortBy: string) {
	const sorted = [...brands];

	switch (normalizeSort(sortBy)) {
		case "name-desc":
			return sorted.sort((a, b) => b.name.localeCompare(a.name));
		case "newest":
			return sorted.sort((a, b) =>
				String(b.createdAt || "").localeCompare(String(a.createdAt || "")),
			);
		case "oldest":
			return sorted.sort((a, b) =>
				String(a.createdAt || "").localeCompare(String(b.createdAt || "")),
			);
		case "name-asc":
			return sorted.sort((a, b) => a.name.localeCompare(b.name));
		case "products-asc":
			return sorted.sort(
				(a, b) => a.productsCount - b.productsCount || a.name.localeCompare(b.name),
			);
		case "products-desc":
		default:
			return sorted.sort(
				(a, b) => b.productsCount - a.productsCount || a.name.localeCompare(b.name),
			);
	}
}

function filterBrands(brands: Brand[], featuredFilter: string, statusFilter: string) {
	let filteredBrands = [...brands];

	if (hasValue(featuredFilter)) {
		const featured = toBoolean(featuredFilter);
		const hasFeaturedMetadata = filteredBrands.some((brand) => brand.featured !== undefined);

		if (hasFeaturedMetadata) {
			filteredBrands = filteredBrands.filter((brand) => brand.featured === featured);
		}
	}

	if (hasValue(statusFilter)) {
		const requestedStatus = statusFilter.toLowerCase();
		const hasStatusMetadata = filteredBrands.some((brand) => brand.status !== undefined);

		if (hasStatusMetadata) {
			filteredBrands = filteredBrands.filter((brand) => {
				const status = String(brand.status ?? "").trim().toLowerCase();
				const isActiveStatus = ["1", "active", "enabled"].includes(status);

				return requestedStatus === status || (toBoolean(requestedStatus) && isActiveStatus);
			});
		}
	}

	return filteredBrands;
}

function BrandLogo({ brand, duplicate = false }: BrandLogoProps) {
	const [imageSrc, setImageSrc] = useState(brand.image || FALLBACK_BRAND_IMAGE);

	return (
		<Link
			href={brand.url}
			tabIndex={duplicate ? -1 : undefined}
			className="group/card block w-[190px] shrink-0 sm:w-[220px] lg:w-[236px]"
			aria-label={`Shop ${brand.name}`}
		>
			<span className="relative block aspect-[4/3] overflow-hidden rounded-xl border border-gray-100 bg-gray-100 shadow-sm">
				<Image
					src={imageSrc}
					alt={`${brand.name} logo`}
					fill
					unoptimized
					sizes="(min-width: 1024px) 236px, (min-width: 640px) 220px, 190px"
					className="object-cover transition duration-500 group-hover/card:scale-[1.03]"
					onError={() => setImageSrc(FALLBACK_BRAND_IMAGE)}
				/>
			</span>
			<span className="mt-4 block truncate text-sm font-medium text-primary-black sm:text-base">
				{brand.name}
			</span>
		</Link>
	);
}

function BrandStripSkeleton() {
	return (
		<section
			className="container mx-auto my-14 overflow-hidden rounded-20 border border-gray-200 bg-white p-6 md:p-8"
			aria-busy="true"
		>
			<div className="mb-8 space-y-3">
				<div className="h-8 w-52 animate-pulse rounded bg-gray-200" />
				<div className="h-5 w-80 max-w-full animate-pulse rounded bg-gray-100" />
			</div>
			<div className="flex gap-7 overflow-hidden py-2">
				{Array.from({ length: 7 }).map((_, index) => (
					<div key={index} className="w-[220px] shrink-0">
						<div className="aspect-[4/3] animate-pulse rounded-xl bg-gray-100" />
						<div className="mt-4 h-4 w-24 animate-pulse rounded bg-gray-100" />
					</div>
				))}
			</div>
		</section>
	);
}

export default function BrandStripMarquee({ section, host, demoOnly }: FashionSectionProps) {
	const config = asRecord(section.config);
	const content = asRecord(config.content);
	const configuredData = asRecord(config.data);
	const data = Object.keys(configuredData).length ? configuredData : config;
	const configuredFilter = asRecord(data.filter);
	const filter = Object.keys(configuredFilter).length ? configuredFilter : asRecord(config.filter);
	const itemsAllow = Math.max(
		1,
		Math.min(24, Math.trunc(Number(data.items_allow ?? config.items_allow) || 8)),
	);
	const dataModel = textValue(data.data_model ?? config.data_model, "brands").toLowerCase();
	const featuredFilter = String(filter.featured ?? "").trim();
	const statusFilter = String(filter.status ?? "").trim();
	const sortFilter = String(filter.sort_by ?? "").trim();

	const [brands, setBrands] = useState<Brand[]>([]);
	const [loading, setLoading] = useState(dataModel === "brands");

	useEffect(() => {
		if (dataModel !== "brands") return;

		let active = true;
		const params = new URLSearchParams({ limit: "60" });

		if (demoOnly) params.set("is_demo", "1");
		if (hasValue(featuredFilter)) params.set("featured", featuredFilter);
		if (hasValue(statusFilter)) params.set("status", statusFilter);
		if (hasValue(sortFilter)) params.set("sort_by", sortFilter);

		fetchStorefrontJson<{ data?: BrandResponse }>(`/landing/brands?${params.toString()}`, host)
			.then((result) => {
				if (!active) return;

				const rows = Array.isArray(result?.data?.brands) ? result.data.brands : [];
				const normalizedBrands = rows
					.map(normalizeBrand)
					.filter((brand): brand is Brand => Boolean(brand));

				setBrands(normalizedBrands);
			})
			.catch(() => {
				if (active) setBrands([]);
			})
			.finally(() => {
				if (active) setLoading(false);
			});

		return () => {
			active = false;
		};
	}, [dataModel, demoOnly, featuredFilter, host, sortFilter, statusFilter]);

	const filteredBrands = filterBrands(brands, featuredFilter, statusFilter);
	const visibleBrands = sortBrands(filteredBrands, sortFilter || "products-desc").slice(
		0,
		itemsAllow,
	);
	const heading = textValue(
		content.heading ?? content.title ?? config.heading,
		textValue(section.title, "Brands We Love"),
	);
	const subheading = textValue(
		content.subheading ?? content.sub_title ?? config.subheading,
		textValue(section.subtitle, "Explore trusted brands from this store."),
	);

	// Keep each half of the loop wider than large viewports. Otherwise a short
	// brand list exposes an empty gap before the duplicated half arrives.
	const repetitions = visibleBrands.length
		? Math.max(1, Math.ceil(MIN_MARQUEE_ITEMS / visibleBrands.length))
		: 1;
	const marqueeBrands = Array.from({ length: repetitions }, () => visibleBrands).flat();
	const marqueeStyle: MarqueeStyle = {
		"--brand-marquee-duration": `${marqueeBrands.length * DESKTOP_SECONDS_PER_ITEM}s`,
		"--brand-marquee-mobile-duration": `${marqueeBrands.length * MOBILE_SECONDS_PER_ITEM}s`,
	};

	if (dataModel !== "brands") return null;
	if (loading) return <BrandStripSkeleton />;

	return (
		<section
			data-storefront-section="fashion-apparel-brand-strip-marquee"
			className="container mx-auto my-14 overflow-hidden rounded-20 border border-gray-200 bg-white p-6 md:p-8"
		>
			<div className="mb-8">
				<h2 className="text-2xl font-semibold text-primary-black">{heading}</h2>
				{subheading ? <p className="mt-2 text-primary-body">{subheading}</p> : null}
			</div>

			{visibleBrands.length ? (
				<div className="group/marquee overflow-hidden py-3" role="region" aria-label={heading}>
					<div
						style={marqueeStyle}
						className="brand-marquee-track flex w-max gap-7 group-hover/marquee:[animation-play-state:paused] motion-reduce:animate-none"
					>
						<div className="flex shrink-0 gap-7" aria-label="Brand list">
							{marqueeBrands.map((brand, index) => (
								<BrandLogo
									key={`primary-${brand.id}-${index}`}
									brand={brand}
									duplicate={index >= visibleBrands.length}
								/>
							))}
						</div>

						<div className="flex shrink-0 gap-7" aria-hidden="true">
							{marqueeBrands.map((brand, index) => (
								<BrandLogo
									key={`duplicate-${brand.id}-${index}`}
									brand={brand}
									duplicate
								/>
							))}
						</div>
					</div>
				</div>
			) : (
				<div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 px-6 py-10 text-center text-sm text-primary-body">
					No brands found.
				</div>
			)}

			<style jsx>{`
				@keyframes brand-marquee-scroll {
					from {
						transform: translateX(0);
					}
					to {
						transform: translateX(calc(-50% - 0.875rem));
					}
				}

				.brand-marquee-track {
					animation: brand-marquee-scroll var(--brand-marquee-duration) linear infinite;
					will-change: transform;
				}

				@media (max-width: 639px) {
					.brand-marquee-track {
						animation-duration: var(--brand-marquee-mobile-duration);
					}
				}

				@media (prefers-reduced-motion: reduce) {
					.brand-marquee-track {
						transform: translateX(0);
					}
				}
			`}</style>
		</section>
	);
}
