"use client";

import { useEffect, useState } from "react";
import { fetchStorefrontJson } from "@/lib/storefront-api-cache";
import type { FashionSectionProps } from "../../types";

export type SectionProduct = {
	id: string;
	name: string;
	slug: string;
	thumbnail?: string;
	image?: string;
	price: number;
	original_price?: number;
	discount_percent?: number;
	quantity?: number;
	brand?: string;
	rating?: number | null;
	reviews?: number;
	created_at?: string;
	category?: { name?: string; slug?: string } | string | null;
	url?: string;
};

const asRecord = (value: unknown): Record<string, unknown> =>
	value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};

const textValue = (value: unknown, fallback: string) => String(value ?? "").trim() || fallback;
const hasValue = (value: unknown) => String(value ?? "").trim() !== "";

const normalizeSort = (value: unknown) => {
	const sort = String(value ?? "").trim().toLowerCase();
	const aliases: Record<string, string> = {
		price_asc: "price-low-high",
		price_desc: "price-high-low",
		name_asc: "name-a-z",
		name_desc: "name-z-a",
		latest: "newest",
	};
	return aliases[sort] || sort || "newest";
};

export const productCategory = (product: SectionProduct) =>
	typeof product.category === "string" ? product.category : product.category?.name || "";

export function useProductsSection({ section, host, demoOnly }: Pick<FashionSectionProps, "section" | "host" | "demoOnly">) {
	const config = asRecord(section.config);
	const content = asRecord(config.content);
	const data = asRecord(config.data);
	const filters = asRecord(data.filter);
	const itemsAllow = Math.max(1, Math.min(24, Math.trunc(Number(data.items_allow) || 8)));
	const dataModel = textValue(data.data_model, "products");
	const params = new URLSearchParams({ perPage: String(itemsAllow) });
	if (demoOnly) params.set("is_demo", "1");
	if (hasValue(filters.category_id)) params.set("category", String(filters.category_id).trim());
	if (hasValue(filters.brand_id)) params.set("brand", String(filters.brand_id).trim());
	if (hasValue(filters.min_price)) params.set("minPrice", String(filters.min_price).trim());
	if (hasValue(filters.max_price)) params.set("maxPrice", String(filters.max_price).trim());
	if (hasValue(filters.demand_tag)) params.set("demand_tag", String(filters.demand_tag).trim().toLowerCase());
	if (hasValue(filters.sort_by)) params.set("sort", normalizeSort(filters.sort_by));
	if (hasValue(filters.in_stock)) {
		const stock = String(filters.in_stock).trim().toLowerCase();
		const normalizedStock = ["1", "true", "yes", "in-stock", "in_stock"].includes(stock)
			? "in-stock"
			: ["0", "false", "no", "out-of-stock", "out_of_stock"].includes(stock)
				? "out-of-stock"
				: stock;
		params.set("stock", normalizedStock);
	}

	const enabled = dataModel === "products";
	const path = `/landing/products?${params.toString()}`;
	const requestKey = JSON.stringify([host, dataModel, path]);
	const [result, setResult] = useState<{ key: string; products: SectionProduct[] } | null>(null);
	const [selection, setSelection] = useState({ key: requestKey, category: "All" });

	useEffect(() => {
		if (!enabled) return;
		let active = true;

		fetchStorefrontJson<{ data?: { products?: SectionProduct[] } }>(path, host)
			.then((response) => {
				if (!active) return;
				setResult({ key: requestKey, products: Array.isArray(response?.data?.products) ? response.data.products : [] });
				setSelection({ key: requestKey, category: "All" });
			})
			.catch(() => {
				if (active) setResult({ key: requestKey, products: [] });
			});

		return () => { active = false; };
	}, [enabled, host, path, requestKey]);

	const products = enabled && result?.key === requestKey ? result.products : [];
	const selectedCategory = selection.key === requestKey ? selection.category : "All";
	const categories = ["All", ...Array.from(new Set(products.map(productCategory).filter(Boolean)))];
	const visibleProducts = selectedCategory === "All" ? products : products.filter((product) => productCategory(product) === selectedCategory);

	return {
		products,
		visibleProducts,
		categories,
		selectedCategory,
		setSelectedCategory: (category: string) => setSelection({ key: requestKey, category }),
		loading: enabled && result?.key !== requestKey,
		dataModel,
		itemsAllow,
		heading: textValue(content.heading, textValue(section.title, "Products")),
		subheading: textValue(content.subheading, textValue(section.subtitle, "Browse products from this store.")),
	};
}
