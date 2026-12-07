"use client";

import { useId, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Autoplay, Navigation } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { categoryHref, type CategoryItem, type CategorySectionProps, useCategorySection } from "./category-section-data";

import "swiper/css";
import "swiper/css/navigation";

function CategoryImage({ category }: { category: CategoryItem }) {
	const [src, setSrc] = useState(category.image || "/images/placeholder.jpg");

	return (
		<Image
			src={src}
			alt={category.name}
			fill
			unoptimized
			loading="lazy"
			sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
			className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
			onError={() => setSrc("/images/placeholder.jpg")}
		/>
	);
}

function CardsSkeleton() {
	return (
		<section className="container mx-auto my-14">
			<div className="mb-8 flex items-end justify-between gap-5">
				<div className="space-y-3">
					<div className="h-8 w-52 animate-pulse rounded bg-gray-200" />
					<div className="h-4 w-72 max-w-full animate-pulse rounded bg-gray-200" />
				</div>
				<div className="hidden h-10 w-32 animate-pulse rounded-full bg-gray-200 sm:block" />
			</div>
			<div className="flex gap-4 overflow-hidden">
				{Array.from({ length: 4 }).map((_, index) => (
					<div key={index} className="aspect-[4/5] w-full shrink-0 animate-pulse rounded-2xl bg-gray-200 sm:w-[calc(50%-8px)] lg:w-[calc(25%-12px)]" />
				))}
			</div>
		</section>
	);
}

export default function CategoryGridCards(props: CategorySectionProps) {
	const { categories, loading, content } = useCategorySection(props);
	const navigationId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
	const previousClass = `category-cards-prev-${navigationId}`;
	const nextClass = `category-cards-next-${navigationId}`;
	const carouselCategories = categories.length > 1 && categories.length < 8
		? Array.from({ length: Math.ceil(8 / categories.length) }, () => categories).flat()
		: categories;

	if (loading) return <CardsSkeleton />;

	return (
		<section data-storefront-section="fashion-apparel-category-grid-cards" className="container mx-auto my-14">
			<div className="mb-8 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
				<div className="max-w-2xl">
					<h2 className="text-2xl font-semibold text-primary-black">{content.heading}</h2>
					<p className="mt-2 text-base font-medium text-primary-body">{content.subheading}</p>
				</div>
				<Link href={content.buttonLink || "/categories"} className="group inline-flex self-end items-center gap-2 rounded-full border border-primary-black px-5 py-2.5 text-sm font-medium text-primary-black transition hover:bg-primary-black hover:text-white sm:self-auto">
					{content.buttonText}
					<ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
				</Link>
			</div>

			{categories.length ? (
				<div className="relative flex items-center gap-2">
					{categories.length > 1 ? (
						<button type="button" aria-label="Previous categories" className={`${previousClass} group flex size-9 shrink-0 !cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white transition hover:bg-primary-black`}>
							<ChevronLeft className="size-5 stroke-primary-black transition-colors group-hover:stroke-white" />
						</button>
					) : null}

					<div className="min-w-0 flex-1 overflow-hidden">
						<Swiper
							modules={[Navigation, Autoplay]}
							spaceBetween={16}
							slidesPerView={1}
							loop={categories.length > 1}
							autoplay={{ delay: 3000, disableOnInteraction: false }}
							navigation={categories.length > 1 ? { prevEl: `.${previousClass}`, nextEl: `.${nextClass}`, addIcons: false } : false}
							breakpoints={{ 640: { slidesPerView: 2 }, 768: { slidesPerView: 3 }, 1024: { slidesPerView: 4 } }}
						>
							{carouselCategories.map((category, index) => (
								<SwiperSlide key={`${category.id}-${index}`} className="h-auto">
									<Link href={categoryHref(category, content.buttonLink)} className="group relative block h-full min-h-80 overflow-hidden rounded-2xl bg-gray-100">
										<div className="relative aspect-[4/5] w-full">
											<CategoryImage key={`${category.id}-${category.image}`} category={category} />
											<div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/5 to-transparent" />
											<div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 md:p-6">
												<h3 className="text-base font-medium text-white">{category.name}</h3>
												<span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-primary-black transition-transform group-hover:rotate-45">
													<ArrowUpRight className="size-5" />
												</span>
											</div>
										</div>
									</Link>
								</SwiperSlide>
							))}
						</Swiper>
					</div>

					{categories.length > 1 ? (
						<button type="button" aria-label="Next categories" className={`${nextClass} group flex size-9 shrink-0 !cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white transition hover:bg-primary-black`}>
							<ChevronRight className="size-5 stroke-primary-black transition-colors group-hover:stroke-white" />
						</button>
					) : null}
				</div>
			) : (
				<div className="flex min-h-56 items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 text-center text-sm text-primary-body">No categories found.</div>
			)}
		</section>
	);
}

