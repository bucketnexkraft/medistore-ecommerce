import type { LandingLanguage } from "./landing-language";

const CATEGORY_LABELS: Record<string, string> = {
  "fashion & apparel": "ফ্যাশন ও পোশাক",
  "electronics & gadgets": "ইলেকট্রনিক্স ও গ্যাজেট",
  "groceries & essentials": "মুদি ও নিত্যপ্রয়োজনীয়",
  "health & beauty": "স্বাস্থ্য ও সৌন্দর্য",
  "home & kitchen": "ঘর ও রান্নাঘর",
  "jewelry & accessories": "জুয়েলারি ও অ্যাকসেসরিজ",
  "sports & fitness": "খেলাধুলা ও ফিটনেস",
  "toys & kids": "খেলনা ও শিশু",
  "books & stationery": "বই ও স্টেশনারি",
  "pet supplies": "পোষা প্রাণীর সামগ্রী",
};

export function getLandingCategoryLabel(name: string, language: LandingLanguage) {
  if (language !== "bn") {
    return name;
  }

  return CATEGORY_LABELS[name.trim().toLowerCase()] || name;
}
