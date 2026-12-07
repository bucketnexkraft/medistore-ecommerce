import { FiSearch } from "react-icons/fi";
import { LuSlidersHorizontal } from "react-icons/lu";
import { type LandingLanguage } from "../../../shared/lib/landing-language";
import { getLandingCategoryLabel } from "../../../shared/lib/landing-category-copy";
import { getLandingCopy } from "../../../shared/lib/landing-copy";
import { useLandingLanguage } from "../../../shared/lib/use-landing-language";

type ThemeCategory = {
  id: number;
  name: string;
};

type ThemesHeroProps = {
  categories: ThemeCategory[];
  activeCategoryId: number | null;
  searchTerm: string;
  onCategoryChange: (categoryId: number | null) => void;
  onSearchChange: (value: string) => void;
  isLoading?: boolean;
};

const THEMES_HERO_COPY: Record<
  LandingLanguage,
  {
    allLabel: string;
    popularLabel: string;
    searchPlaceholder: string;
    subtitle: string;
    title: string;
  }
> = {
  en: {
    title: "Browse all themes",
    subtitle:
      "Choose the perfect template to launch your store, manage operations, and scale your business with confidence no matter where you are in your journey.",
    popularLabel: "Popular:",
    allLabel: "All",
    searchPlaceholder: "Search",
  },
  bn: {
    title: "সব থিম দেখুন",
    subtitle:
      "আপনার স্টোর চালু, অপারেশন ম্যানেজ, এবং ব্যবসা বড় করার জন্য সবচেয়ে উপযুক্ত টেমপ্লেট বেছে নিন - আপনি যেখানেই থাকুন না কেন আত্মবিশ্বাসের সঙ্গে।",
    popularLabel: "জনপ্রিয়:",
    allLabel: "সব",
    searchPlaceholder: "খুঁজুন",
  },
};

export default function ThemesHero({
  categories,
  activeCategoryId,
  searchTerm,
  onCategoryChange,
  onSearchChange,
  isLoading = false,
}: ThemesHeroProps) {
  const language = useLandingLanguage();
  const copy = THEMES_HERO_COPY[language];
  const landingCopy = getLandingCopy(language);

  if (isLoading) {
    return (
      <section className="bg-[#FCFBF7] px-6 pb-12 pt-32 lg:px-8 lg:pb-16 lg:pt-40">
        <div className="mx-auto max-w-[1920px]">
          <div className="mx-auto flex min-h-[420px] max-w-[752px] flex-col items-center justify-center text-center">
            <div className="h-12 w-[min(100%,360px)] rounded-full bg-[#E7E1D8] sm:h-14 sm:w-[440px]" />
            <div className="mt-4 h-4 w-[min(100%,560px)] rounded-full bg-[#E7E1D8]" />
            <div className="mt-2 h-4 w-[min(100%,500px)] rounded-full bg-[#E7E1D8]" />

            <div className="mt-6 flex w-full flex-wrap items-center justify-center gap-2">
              <div className="h-4 w-16 rounded-full bg-[#E7E1D8]" />
              <div className="h-8 w-14 rounded-full bg-[#E7E1D8]" />
              <div className="h-8 w-20 rounded-full bg-[#E7E1D8]" />
              <div className="h-8 w-16 rounded-full bg-[#E7E1D8]" />
              <div className="h-8 w-[4.5rem] rounded-full bg-[#E7E1D8]" />
            </div>

            <div className="mt-6 h-12 w-full rounded-full bg-[#E7E1D8]" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-[#FCFBF7] px-6 pb-12 pt-32 lg:px-8 lg:pb-16 lg:pt-40">
      <div className="mx-auto max-w-[1920px]">
        <div className="mx-auto flex min-h-[420px] max-w-[752px] flex-col items-center justify-center text-center">
          <h1 className="text-[36px] font-medium leading-[1.08] tracking-[-0.045em] text-black sm:text-[56px]">
            {copy.title}
          </h1>

          <p className="mt-4 max-w-[752px] text-[16px] font-normal leading-[1.45] tracking-[-0.02em] text-[#374151] sm:text-[18px]">
            {copy.subtitle}
          </p>

          <div role="search" aria-label={landingCopy.templates.searchLabel} className="mt-4 w-full">
            <div className="flex items-center gap-2">
              <label className="flex h-12 min-w-0 flex-1 items-center rounded-full border border-[#5423E7] bg-white px-4 shadow-[0_10px_30px_rgba(84,35,231,0.06)] sm:h-14 sm:px-5">
                <FiSearch aria-hidden="true" className="h-4 w-4 text-[#4B5563]" />
                <input
                  type="search"
                  placeholder={copy.searchPlaceholder}
                  value={searchTerm}
                  onChange={(event) => onSearchChange(event.target.value)}
                className="ml-3 w-full bg-transparent text-[16px] font-medium text-[#5A5A59] placeholder:text-[#5A5A59] outline-none sm:text-[18px]"
                />
              </label>
              <button
                type="button"
                aria-label={landingCopy.templates.filterLabel}
                className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#5423E7] p-3 sm:h-14 sm:w-14 sm:p-4"
              >
                <LuSlidersHorizontal aria-hidden="true" className="h-5 w-5 text-white sm:h-6 sm:w-6" />
              </button>
            </div>
          </div>

          <div className="mt-4 flex w-full flex-wrap items-center gap-2 text-left">
            <span className="text-[14px] font-medium leading-none text-black sm:text-[16px]">
              {copy.popularLabel}
            </span>

            <button
              type="button"
              aria-pressed={activeCategoryId === null}
              onClick={() => onCategoryChange(null)}
              className={`cursor-pointer rounded-full border px-4 py-2 text-[13px] font-bold leading-none transition sm:text-[14px] ${
                activeCategoryId === null
                  ? "border-[#5423E7] bg-[#5423E7] text-white"
                  : "border-[#E5E7EB] bg-white text-[#6B7280]"
              }`}
            >
              {copy.allLabel}
            </button>

            {categories.map((category) => {
              const isActive = category.id === activeCategoryId;

              return (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onCategoryChange(category.id)}
                  className={`cursor-pointer rounded-full border px-4 py-2 text-[13px] font-normal leading-none transition sm:text-[14px] ${
                    isActive
                      ? "border-[#5423E7] bg-[#5423E7] font-bold text-white"
                      : "border-[#E5E7EB] bg-white text-[#6B7280]"
                  }`}
                >
                  {getLandingCategoryLabel(category.name, language)}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
