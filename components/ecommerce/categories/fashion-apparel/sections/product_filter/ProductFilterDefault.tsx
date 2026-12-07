"use client";

import { useEffect, useState } from "react";
import ProductsBrowsePanel from "@/components/products/ProductsBrowsePanel";
import { fetchStorefrontJson } from "@/lib/storefront-api-cache";
import type { FashionSectionProps } from "../../types";

type FilterOption = {
	id: string;
	name: string;
	slug: string;
};

type DemandTagOption = {
	value: string;
	label: string;
};

type ProductItem = {
	id: string;
	name: string;
	slug: string;
	thumbnail: string;
	price: number;
	original_price?: number | null;
	discount_percent?: number;
	quantity: number;
	brand: string;
	brand_slug: string;
	rating?: number | null;
	reviews?: number;
	category: {
		name: string;
		slug: string;
	} | null;
	url: string;
};

type ProductsMeta = {
	current_page: number;
	last_page: number;
	per_page: number;
	total: number;
	has_more: boolean;
};

type SelectedFilters = {
	q: string;
	category: string;
	brand: string;
	demand_tag: string;
	stock: string;
	sort: string;
	min_price: number | null;
	max_price: number | null;
};

type ProductsData = {
	products: ProductItem[];
	productsMeta: ProductsMeta;
	categories: FilterOption[];
	brands: FilterOption[];
	demandTags: DemandTagOption[];
	selected: SelectedFilters;
};

type ProductsApiData = {
	products?: ProductItem[];
	products_meta?: Partial<ProductsMeta>;
	filters?: {
		categories?: FilterOption[];
		brands?: FilterOption[];
		demand_tags?: DemandTagOption[];
		selected?: Partial<SelectedFilters>;
	};
};

type ProductsApiResponse = {
	data?: ProductsApiData;
};

const DEFAULT_ITEMS_ALLOW = 12;
const MAX_ITEMS_ALLOW = 24;

const asRecord = (value: unknown): Record<string, unknown> =>
	value && typeof value === "object" && !Array.isArray(value)
		? (value as Record<string, unknown>)
		: {};

const stringValue = (value: unknown, fallback = "") => {
	const normalized = String(value ?? "").trim();
	return normalized || fallback;
};

const optionalNumber = (value: unknown) => {
	if (value === null || value === undefined || value === "") return null;

	const number = Number(value);
	return Number.isFinite(number) ? number : null;
};

function ProductFilterSkeleton() {
	return (
		<section
			className="section my-14 grid grid-cols-1 gap-6 lg:grid-cols-4 lg:gap-8"
			aria-label="Loading product filters"
			aria-busy="true"
		>
			<div className="h-[540px] animate-pulse rounded-lg border border-gray-200 bg-gray-50 lg:col-span-1" />
			<div className="space-y-6 lg:col-span-3">
				<div className="h-28 animate-pulse rounded-3xl border border-gray-200 bg-gray-50" />
				<div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
					{Array.from({ length: 6 }).map((_, index) => (
						<div key={index} className="aspect-[4/5] animate-pulse rounded-xl bg-gray-100" />
					))}
				</div>
			</div>
		</section>
	);
}

export default function ProductFilterDefault({ section, host, demoOnly }: FashionSectionProps) {
	const config = asRecord(section.config);
	const configuredData = asRecord(config.data);
	const dataConfig = Object.keys(configuredData).length ? configuredData : config;
	const configuredFilter = asRecord(dataConfig.filter);
	const filter = Object.keys(configuredFilter).length
		? configuredFilter
		: asRecord(config.filter);
	const dataModel = stringValue(dataConfig.data_model ?? config.data_model, "products").toLowerCase();
	const itemsAllow = Math.max(
		1,
		Math.min(
			MAX_ITEMS_ALLOW,
			Math.trunc(Number(dataConfig.items_allow ?? config.items_allow) || DEFAULT_ITEMS_ALLOW),
		),
	);

	const query = stringValue(filter.q ?? filter.search);
	const category = stringValue(filter.category ?? filter.category_slug);
	const brand = stringValue(filter.brand ?? filter.brand_slug);
	const demandTag = stringValue(filter.demand_tag);
	const stock = stringValue(filter.stock ?? filter.availability, "all");
	const sort = stringValue(filter.sort ?? filter.sort_by, "newest");
	const minPrice = optionalNumber(filter.min_price ?? filter.minPrice);
	const maxPrice = optionalNumber(filter.max_price ?? filter.maxPrice);

	const [productsData, setProductsData] = useState<ProductsData | null>(null);
	const [loading, setLoading] = useState(dataModel === "products");

	useEffect(() => {
		if (dataModel !== "products") return;

		let active = true;
		const params = new URLSearchParams({
			page: "1",
			perPage: String(itemsAllow),
		});

		if (query) params.set("q", query);
		if (category) params.set("category", category);
		if (brand) params.set("brand", brand);
		if (demandTag) params.set("demand_tag", demandTag);
		if (stock !== "all") params.set("stock", stock);
		if (sort !== "newest") params.set("sort", sort);
		if (minPrice !== null) params.set("minPrice", String(minPrice));
		if (maxPrice !== null) params.set("maxPrice", String(maxPrice));
		if (demoOnly) params.set("is_demo", "1");

		fetchStorefrontJson<ProductsApiResponse>(`/landing/products?${params.toString()}`, host)
			.then((result) => {
				if (!active) return;

				const responseData = result?.data;
				const meta = responseData?.products_meta;
				const selected = responseData?.filters?.selected;

				setProductsData({
					products: Array.isArray(responseData?.products) ? responseData.products : [],
					productsMeta: {
						current_page: Number(meta?.current_page || 1),
						last_page: Number(meta?.last_page || 1),
						per_page: Number(meta?.per_page || itemsAllow),
						total: Number(meta?.total || 0),
						has_more: Boolean(meta?.has_more),
					},
					categories: Array.isArray(responseData?.filters?.categories)
						? responseData.filters.categories
						: [],
					brands: Array.isArray(responseData?.filters?.brands)
						? responseData.filters.brands
						: [],
					demandTags: Array.isArray(responseData?.filters?.demand_tags)
						? responseData.filters.demand_tags
						: [],
					selected: {
						q: stringValue(selected?.q, query),
						category: stringValue(selected?.category, category),
						brand: stringValue(selected?.brand, brand),
						demand_tag: stringValue(selected?.demand_tag, demandTag),
						stock: stringValue(selected?.stock, stock),
						sort: stringValue(selected?.sort, sort),
						min_price: optionalNumber(selected?.min_price ?? minPrice),
						max_price: optionalNumber(selected?.max_price ?? maxPrice),
					},
				});
			})
			.catch(() => {
				if (active) setProductsData(null);
			})
			.finally(() => {
				if (active) setLoading(false);
			});

		return () => {
			active = false;
		};
	}, [
		brand,
		category,
		dataModel,
		demandTag,
		demoOnly,
		host,
		itemsAllow,
		maxPrice,
		minPrice,
		query,
		sort,
		stock,
	]);

	if (dataModel !== "products") return null;
	if (loading) return <ProductFilterSkeleton />;
	if (!productsData) return null;

	return (
		<section
			data-storefront-section="fashion-apparel-product-filter-default"
			className="section my-14"
		>
			<ProductsBrowsePanel
				initialProducts={productsData.products}
				initialMeta={productsData.productsMeta}
				categories={productsData.categories}
				brands={productsData.brands}
				demandTags={productsData.demandTags}
				initialSelected={productsData.selected}
				storefrontHost={host}
				demoOnly={demoOnly}
				syncFiltersToUrl={false}
			/>
		</section>
	);
}
