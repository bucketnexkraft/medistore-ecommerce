"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, ArrowUpRight, Eye, GitCompareArrows, Heart, Star } from "lucide-react";
import SafeImage from "@/components/common/SafeImage";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCompare } from "@/components/providers/CompareProvider";
import { useWishlist } from "@/components/providers/WishlistProvider";
import { toast } from "@/hooks/use-toast";
import { useAmount } from "@/lib/amount";
import { cn } from "@/lib/utils";
import type { FashionSectionProps } from "../../types";
import { productCategory, type SectionProduct, useProductsSection } from "./products-section-data";

function ProductOneCard({ product }: { product: SectionProduct }) {
	const router = useRouter();
	const pathname = usePathname();
	const { formatAmount } = useAmount();
	const { isAuthenticated } = useAuth();
	const { isWishlisted, isMutating, toggleItem } = useWishlist();
	const { isCompared, toggleItem: toggleCompareItem, maxItems } = useCompare();
	const productId = String(product.id);
	const href = product.url || `/product/${product.slug}`;
	const productSlug = product.slug || href.match(/^\/product\/([^/?#]+)/)?.[1] || "";
	const imageSrc = product.thumbnail || product.image || "/images/placeholder.jpg";
	const category = productCategory(product) || "Product";
	const price = Number(product.price || 0);
	const originalPrice = Number(product.original_price || 0);
	const hasOriginalPrice = Number.isFinite(originalPrice) && originalPrice > price;
	const discount = hasOriginalPrice
		? Math.round(((originalPrice - price) / originalPrice) * 100)
		: Math.round(Number(product.discount_percent || 0));
	const rating = Math.max(0, Math.min(5, Number(product.rating || 0)));
	const reviews = Math.max(0, Number(product.reviews || 0));
	const isOutOfStock = product.quantity != null && Number.isFinite(Number(product.quantity)) && Number(product.quantity) <= 0;
	const isFavorite = isWishlisted(productId) || (productSlug ? isWishlisted(productSlug) : false);
	const isWishlistPending = isMutating(productId || productSlug);
	const isInCompare = isCompared(productId) || (productSlug ? isCompared(productSlug) : false);

	const handleWishlist = async (event: MouseEvent<HTMLButtonElement>) => {
		event.preventDefault();
		event.stopPropagation();
		if (!isAuthenticated) {
			router.push(`/signin?redirect=${encodeURIComponent(pathname || href)}`);
			return;
		}
		const success = await toggleItem({ productId, productSlug: productSlug || undefined });
		toast(success
			? { title: isFavorite ? "Removed from wishlist" : "Added to wishlist", description: product.name }
			: { title: "Wishlist update failed", description: `Could not update ${product.name}. Please try again.` });
	};

	const handleCompare = (event: MouseEvent<HTMLButtonElement>) => {
		event.preventDefault();
		event.stopPropagation();
		const result = toggleCompareItem({
			product_id: productId,
			slug: productSlug || undefined,
			name: product.name,
			thumbnail: imageSrc,
			price,
			brand: { name: product.brand || category },
			available_quantity: Number(product.quantity || 0),
			stock_label: isOutOfStock ? "Out of stock" : "In stock",
			url: href,
		});
		if (!result.success && result.reason === "limit") {
			toast({ title: "Compare list is full", description: `You can compare up to ${maxItems} products at a time.` });
			return;
		}
		toast({ title: result.added ? "Added to compare" : "Removed from compare", description: product.name });
	};

	return (
		<article className="group/card min-w-0">
			<div className="relative isolate aspect-[4/5] overflow-hidden rounded-2xl bg-[#f3f3f1] ring-1 ring-black/[0.04]">
				<Link href={href} aria-label={`View ${product.name}`} className="absolute inset-0 z-0 outline-none focus-visible:ring-2 focus-visible:ring-primary-blue focus-visible:ring-inset">
					<SafeImage unoptimized src={imageSrc} fallbackSrc="/images/placeholder.jpg" alt={product.name} fill sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition duration-700 ease-out group-hover/card:scale-[1.045] group-hover/card:brightness-[0.94]" />
				</Link>

				{isOutOfStock ? (
					<span className="absolute left-3 top-3 z-10 rounded-full bg-primary-black px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-white">Sold out</span>
				) : discount > 0 ? (
					<span className="absolute left-3 top-3 z-10 rounded-full bg-[#ff6846] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-white">Sale {discount}%</span>
				) : null}

				<div className="absolute right-3 top-3 z-20 flex flex-col gap-2 transition-all duration-300 lg:translate-x-3 lg:opacity-0 lg:group-hover/card:translate-x-0 lg:group-hover/card:opacity-100 lg:group-focus-within/card:translate-x-0 lg:group-focus-within/card:opacity-100">
					<button type="button" onClick={handleWishlist} disabled={isWishlistPending} aria-label={`${isFavorite ? "Remove" : "Add"} ${product.name} ${isFavorite ? "from" : "to"} wishlist`} aria-pressed={isFavorite} className={cn("flex size-10 cursor-pointer items-center justify-center rounded-full bg-white text-primary-black shadow-[0_6px_20px_rgba(15,23,42,0.12)] outline-none focus-visible:ring-2 focus-visible:ring-primary-blue disabled:cursor-not-allowed disabled:opacity-50", isFavorite && "bg-secondary-red text-white")}><Heart className={cn("size-[17px]", isFavorite && "fill-current")} /></button>
					<button type="button" onClick={handleCompare} aria-label={`${isInCompare ? "Remove" : "Add"} ${product.name} ${isInCompare ? "from" : "to"} compare`} aria-pressed={isInCompare} className={cn("flex size-10 cursor-pointer items-center justify-center rounded-full bg-white text-primary-black shadow-[0_6px_20px_rgba(15,23,42,0.12)] outline-none focus-visible:ring-2 focus-visible:ring-primary-blue", isInCompare && "bg-primary-blue text-white")}><GitCompareArrows className="size-[17px]" /></button>
				</div>

				<Link href={href} className="absolute inset-x-3 bottom-3 z-20 flex min-h-11 translate-y-0 items-center justify-center gap-2 rounded-full bg-white/95 px-4 text-sm font-semibold opacity-100 shadow-[0_8px_28px_rgba(15,23,42,0.16)] backdrop-blur-sm outline-none transition-all duration-300 focus-visible:ring-2 focus-visible:ring-primary-blue lg:translate-y-3 lg:opacity-0 lg:group-hover/card:translate-y-0 lg:group-hover/card:opacity-100 lg:group-focus-within/card:translate-y-0 lg:group-focus-within/card:opacity-100">
					<Eye className="size-4 text-primary-black" />
					<span className="text-primary-black">View product</span>
				</Link>
			</div>

			<div className="px-1 pb-1 pt-4">
				<div className="mb-2 flex min-w-0 items-center justify-between gap-3">
					<span className="truncate text-[11px] font-semibold uppercase tracking-[0.12em] text-primary-body">{product.brand || category}</span>
					{reviews > 0 ? (
						<span className="flex shrink-0 items-center gap-1 text-xs text-primary-body" aria-label={`${rating.toFixed(1)} out of 5 stars, ${reviews} reviews`}><Star aria-hidden="true" className="size-3.5 fill-[#ff9f43] text-[#ff9f43]" /><span className="font-medium text-primary-black">{rating.toFixed(1)}</span> ({reviews})</span>
					) : <span className="shrink-0 text-xs text-primary-body">No reviews</span>}
				</div>
				<h3 className="line-clamp-2 min-h-12 text-base font-semibold leading-6 text-primary-black"><Link href={href} className="outline-none transition-colors hover:text-primary-blue focus-visible:underline">{product.name}</Link></h3>
				<div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-gray-200/80 pt-3">
					<div className="flex flex-wrap items-baseline gap-2">
						<span className={cn("text-lg font-bold", hasOriginalPrice ? "text-[#ff6846]" : "text-primary-black")}>{formatAmount(price)}</span>
						{hasOriginalPrice ? <del className="text-xs text-primary-body/65">{formatAmount(originalPrice)}</del> : null}
					</div>
					<Link href={href} aria-label={`View ${product.name}`} className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-black text-white outline-none transition duration-300 hover:rotate-45 hover:bg-primary-blue focus-visible:ring-2 focus-visible:ring-primary-blue focus-visible:ring-offset-2">
						<ArrowUpRight className="size-4" />
					</Link>
				</div>
			</div>
		</article>
	);
}

function ProductOneSkeleton() {
	return (
		<section className="container mx-auto my-14" aria-busy="true">
			<div className="mb-6 flex items-center justify-between gap-6"><div className="h-8 w-56 animate-pulse rounded bg-gray-200" /><div className="h-8 w-1/2 animate-pulse rounded bg-gray-100" /></div>
			<div className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 8 }).map((_, index) => <div key={index}><div className="aspect-[4/5] animate-pulse rounded-2xl bg-gray-200" /><div className="mt-4 h-20 animate-pulse rounded-lg bg-gray-100" /></div>)}</div>
		</section>
	);
}

export default function ProductOne({ section, host, demoOnly }: FashionSectionProps) {
	const { visibleProducts, categories, selectedCategory, setSelectedCategory, loading, dataModel, heading } = useProductsSection({ section, host, demoOnly });

	if (loading && dataModel === "products") return <ProductOneSkeleton />;

	return (
		<section data-storefront-section="fashion-apparel-products-one" className="container mx-auto my-14">
			<div className="mb-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
				<h2 className="shrink-0 text-2xl font-semibold text-primary-black">{heading}</h2>
				<div className="flex min-w-0 flex-1 items-center gap-5 overflow-x-auto pb-1 lg:justify-end">
					{categories.length > 1 ? categories.map((category) => <button key={category} type="button" onClick={() => setSelectedCategory(category)} className={cn("shrink-0 cursor-pointer whitespace-nowrap border-b-2 px-1 pb-2 text-sm transition", selectedCategory === category ? "border-[#ff7a2f] font-medium text-primary-black" : "border-transparent text-primary-body hover:text-primary-black")}>{category === "All" ? "All Products" : category}</button>) : null}
				</div>
			</div>

			{visibleProducts.length ? <div className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">{visibleProducts.map((product) => <ProductOneCard key={product.id} product={product} />)}</div> : <div className="flex min-h-80 items-center justify-center rounded border border-dashed border-gray-300 bg-gray-50 px-6 text-center text-primary-body">No products found.</div>}
			<div className="mt-8 flex justify-end">
				<Link href="/products" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-primary-black bg-white px-6 py-2.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-blue focus-visible:ring-offset-2">
					<span className="text-primary-black">All Products</span>
					<ArrowRight className="size-4 text-primary-black" />
				</Link>
			</div>
		</section>
	);
}
