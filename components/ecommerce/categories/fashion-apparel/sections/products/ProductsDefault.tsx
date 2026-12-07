"use client";

import StorefrontProductCard from "@/components/common/product/StorefrontProductCard";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { FashionSectionProps } from "../../types";
import { useProductsSection } from "./products-section-data";

function ProductSkeleton() {
	return (
		<section className="container mx-auto my-14 rounded-20 border border-gray-200 bg-white p-6 md:p-8">
			<div className="mb-8 h-8 w-48 animate-pulse rounded bg-gray-200" />
			<div className="mb-8 flex gap-3 overflow-hidden">
				{Array.from({ length: 5 }).map((_, index) => <div key={index} className="h-10 w-28 shrink-0 animate-pulse rounded-full bg-gray-200" />)}
			</div>
			<div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
				{Array.from({ length: 8 }).map((_, index) => (
					<div key={index} className="overflow-hidden rounded-lg bg-white shadow-md">
						<div className="h-64 animate-pulse bg-gray-200" />
						<div className="space-y-3 p-4"><div className="h-5 w-3/4 animate-pulse rounded bg-gray-200" /><div className="h-5 w-1/2 animate-pulse rounded bg-gray-200" /></div>
					</div>
				))}
			</div>
		</section>
	);
}

export default function ProductsDefault({ section, host, demoOnly }: FashionSectionProps) {
	const { visibleProducts, categories, selectedCategory, setSelectedCategory, loading, dataModel, heading, subheading } = useProductsSection({ section, host, demoOnly });

	if (loading && dataModel === "products") return <ProductSkeleton />;

	return (
		<section data-storefront-section="fashion-apparel-products-default" className="container mx-auto my-14 rounded-20 border border-gray-200 bg-white p-6 md:p-8">
			<h2 className="mb-2 text-2xl font-semibold text-primary-black">{heading}</h2>
			{subheading ? <p className="mb-8 text-primary-body">{subheading}</p> : null}
			{categories.length > 1 ? (
				<div className="mb-8 flex gap-3 overflow-x-auto pb-2">
					{categories.map((category) => <Button key={category} type="button" onClick={() => setSelectedCategory(category)} variant={selectedCategory === category ? "default" : "outline"} className={cn("whitespace-nowrap rounded-full", selectedCategory === category ? "bg-primary-blue text-white hover:bg-primary-blue" : "border-0 shadow-none text-primary-body")}>{category}</Button>)}
				</div>
			) : null}
			{visibleProducts.length ? (
				<div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
					{visibleProducts.map((product) => {
						const category = typeof product.category === "string" ? product.category : product.category?.name || "Product";
						const href = product.url || `/product/${product.slug}`;
						return <StorefrontProductCard key={product.id} productId={String(product.id)} productSlug={product.slug} href={href} name={product.name} imageSrc={product.thumbnail || product.image || "/images/placeholder.jpg"} badgeText={category} metaText={product.reviews ? `* ${Number(product.rating || 0).toFixed(1)}` : "No reviews"} price={Number(product.price || 0)} originalPrice={product.original_price} discountPercent={product.discount_percent} footerText={product.reviews ? `${product.reviews} review${product.reviews === 1 ? "" : "s"}` : "Be the first to review"} availableQuantity={Number(product.quantity || 0)} />;
					})}
				</div>
			) : <div className="py-12 text-center text-lg text-gray-500">No products found.</div>}
		</section>
	);
}
