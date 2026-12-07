"use client";

import { useId, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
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
			sizes="(min-width: 1024px) 14vw, (min-width: 640px) 24vw, 42vw"
			className="object-cover transition-transform duration-300 group-hover:scale-105"
			onError={() => setSrc("/images/placeholder.jpg")}
		/>
	);
}

function ClassicSkeleton() {
	return (
		<section className="container mx-auto my-14 rounded-3xl bg-[#f6f3ef] px-5 py-10 md:px-10 md:py-12">
			<div className="mb-10 flex items-end justify-between gap-5">
				<div className="space-y-3">
					<div className="h-8 w-52 animate-pulse rounded bg-gray-200" />
					<div className="h-4 w-72 max-w-full animate-pulse rounded bg-gray-200" />
				</div>
				<div className="hidden h-10 w-32 animate-pulse rounded-full bg-gray-200 sm:block" />
			</div>
			<div className="flex gap-4 overflow-hidden">
				{Array.from({ length: 6 }).map((_, index) => (
					<div key={index} className="w-[calc(50%-8px)] shrink-0 space-y-3 sm:w-[calc(33.333%-11px)] lg:w-[calc(16.666%-14px)]">
						<div className="mx-auto aspect-square w-full animate-pulse rounded-full bg-gray-200" />
						<div className="mx-auto h-4 w-2/3 animate-pulse rounded bg-gray-200" />
					</div>
				))}
			</div>
		</section>
	);
}

export default function CategoryGridClassic(props: CategorySectionProps) {
	const { categories, loading, content } = useCategorySection(props);
	const navigationId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
	const previousClass = `category-classic-prev-${navigationId}`;
	const nextClass = `category-classic-next-${navigationId}`;

	if (loading) return <ClassicSkeleton />;

	return (
		<section data-storefront-section="fashion-apparel-category-grid-classic" className="container mx-auto my-14 rounded-3xl bg-[#f6f3ef] px-5 py-10 md:px-10 md:py-12">
			<div className="mb-10 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
				<div className="max-w-2xl">
					<h2 className="text-2xl font-semibold text-primary-black">{content.heading}</h2>
					<p className="mt-3 text-base font-medium text-primary-body">{content.subheading}</p>
				</div>
				<Link href={content.buttonLink || "/categories"} className="group inline-flex self-end items-center gap-2 rounded-full border border-primary-black px-5 py-2.5 text-sm font-medium text-primary-black transition hover:bg-primary-black hover:text-white sm:self-auto">
					{content.buttonText}
					<ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
				</Link>
			</div>

			{categories.length ? (
				<div className="relative flex items-center gap-2">
					<button type="button" aria-label="Previous categories" className={`${previousClass} group flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white transition hover:bg-primary-black`}>
						<ChevronLeft className="size-5 stroke-primary-black transition-colors group-hover:stroke-white" />
					</button>

					<div className="min-w-0 flex-1 overflow-hidden">
						<Swiper
							modules={[Navigation, Autoplay]}
							spaceBetween={16}
							slidesPerView={2}
							loop={categories.length > 6}
							autoplay={{ delay: 3000, disableOnInteraction: false }}
							navigation={{ prevEl: `.${previousClass}`, nextEl: `.${nextClass}` }}
							breakpoints={{ 640: { slidesPerView: 3 }, 768: { slidesPerView: 4 }, 1024: { slidesPerView: 6 } }}
						>
							{categories.map((category) => (
								<SwiperSlide key={category.id}>
									<Link href={categoryHref(category, content.buttonLink)} className="group block text-center">
										<div className="relative mx-auto aspect-square w-full overflow-hidden rounded-full border-4 border-white bg-gray-100 shadow-sm transition-shadow duration-300 group-hover:shadow-lg">
											<CategoryImage key={`${category.id}-${category.image}`} category={category} />
										</div>
										<h3 className="mt-4 line-clamp-1 text-base font-medium text-primary-black transition-colors group-hover:text-primary-body">{category.name}</h3>
									</Link>
								</SwiperSlide>
							))}
						</Swiper>
					</div>

					<button type="button" aria-label="Next categories" className={`${nextClass} group flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white transition hover:bg-primary-black`}>
						<ChevronRight className="size-5 stroke-primary-black transition-colors group-hover:stroke-white" />
					</button>
				</div>
			) : (
				<div className="flex min-h-48 items-center justify-center rounded-2xl border border-dashed border-black/15 bg-white/50 px-6 text-center text-sm text-primary-body">No categories found.</div>
			)}
		</section>
	);
}

