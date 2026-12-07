import Image from "next/image";
import { getLandingLanguageFromServer } from "../../shared/lib/landing-language-server";
import type { LandingLanguage } from "../../shared/lib/landing-language";

type TemplateFeature = {
  title: string;
  description: string;
};

const TEMPLATE_FEATURES: Record<LandingLanguage, TemplateFeature[]> = {
  en: [
    {
      title: "Storefront & Sales",
      description:
        "Launch a dynamic online store with a drag-and-drop home page builder, ready-made templates, and multi-language plus multi-currency support.",
    },
    {
      title: "Order & Payment Management",
      description:
        "Track orders end-to-end with a public tracking page, manage payments, invoices, and returns or exchanges all in one flow.",
    },
    {
      title: "Inventory & Multi-Warehouse",
      description:
        "Manage stock across multiple warehouses in real time so oversell, low visibility, and manual sync issues do not slow you down.",
    },
    {
      title: "Marketing & Growth",
      description:
        "Run referral programs, bundle offers, discount campaigns, and social channel promotions from a single control center.",
    },
    {
      title: "AI Reports & Analytics",
      description:
        "Get AI-powered sales insights and a smart assistant that helps you make decisions without digging through raw dashboards.",
    },
    {
      title: "Shipping & Delivery",
      description:
        "Connect your couriers, book deliveries, configure shipping charges, and track shipments from one dashboard.",
    },
  ],
  bn: [
    {
      title: "স্টোরফ্রন্ট ও বিক্রি",
      description:
        "ড্র্যাগ-এন্ড-ড্রপ হোমপেজ বিল্ডার, রেডি-মেড টেমপ্লেট, এবং মাল্টি-ল্যাঙ্গুয়েজ ও মাল্টি-কারেন্সি সাপোর্টসহ একটি ডায়নামিক অনলাইন স্টোর চালু করুন।",
    },
    {
      title: "অর্ডার ও পেমেন্ট ম্যানেজমেন্ট",
      description:
        "পাবলিক ট্র্যাকিং পেজ দিয়ে শুরু থেকে শেষ পর্যন্ত অর্ডার ট্র্যাক করুন, আর এক জায়গা থেকেই পেমেন্ট, ইনভয়েস, রিটার্ন বা এক্সচেঞ্জ ম্যানেজ করুন।",
    },
    {
      title: "ইনভেন্টরি ও মাল্টি-ওয়্যারহাউস",
      description:
        "রিয়েল-টাইমে একাধিক ওয়্যারহাউসে স্টক ম্যানেজ করুন, যাতে oversell, কম visibility, আর manual sync-এর ঝামেলা আপনাকে ধীর না করে।",
    },
    {
      title: "মার্কেটিং ও গ্রোথ",
      description:
        "একটি কন্ট্রোল সেন্টার থেকেই রেফারেল প্রোগ্রাম, বান্ডল অফার, ডিসকাউন্ট ক্যাম্পেইন, আর সোশ্যাল চ্যানেল প্রোমোশন চালান।",
    },
    {
      title: "AI রিপোর্ট ও অ্যানালিটিক্স",
      description:
        "AI-চালিত সেলস ইনসাইট ও স্মার্ট অ্যাসিস্ট্যান্ট পান, যা raw dashboard না ঘেঁটেই সিদ্ধান্ত নিতে সাহায্য করবে।",
    },
    {
      title: "শিপিং ও ডেলিভারি",
      description:
        "কুরিয়ার সংযুক্ত করুন, ডেলিভারি বুক করুন, শিপিং চার্জ নির্ধারণ করুন এবং এক ড্যাশবোর্ড থেকেই প্রতিটি ডেলিভারি ট্র্যাক করুন।",
    },
  ],
};

const TEMPLATE_SECTION_COPY: Record<
  LandingLanguage,
  { titleLead: string; titleAccent: string; description: string }
> = {
  en: {
    titleLead: "All-in-one",
    titleAccent: "platform",
    description: "Everything you need to start, scale and manage your business.",
  },
  bn: {
    titleLead: "সবকিছু এক",
    titleAccent: "প্ল্যাটফর্মে",
    description: "ব্যবসা শুরু, বড় করা, আর ম্যানেজ করার জন্য যা কিছু দরকার সবই এখানে।",
  },
};

const featureIllustrations = ["storefront", "payments", "inventory", "marketing", "analytics", "delivery"] as const;

export default async function Process() {
  const language = await getLandingLanguageFromServer();
  const copy = TEMPLATE_SECTION_COPY[language];
  const templateFeatures = TEMPLATE_FEATURES[language];

  return (
    <section aria-labelledby="platform-features-title" className="bg-[#F7F7F8] px-6 py-16 sm:py-20 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-[1320px]">
        <div className="mx-auto max-w-[850px] text-center">
          <h2 id="platform-features-title" className="text-[clamp(2rem,3.5vw,3rem)] font-semibold leading-[1.4] tracking-normal text-[#21172F]">
            {copy.titleLead}{" "}
            <span className="text-[var(--landing-primary)]">{copy.titleAccent}</span>
          </h2>
          <p className="mx-auto mt-4 max-w-[720px] text-base leading-7 text-[#667085] sm:text-lg sm:leading-8">
            {copy.description}
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:mt-12 xl:grid-cols-12 xl:gap-6">
          {templateFeatures.map((feature, index) => {
            const isFeatured = index < 2;

            return (
              <article
                key={feature.title}
                className={`flex h-full min-h-[290px] flex-col overflow-hidden rounded-[24px] border border-[#E5DFEB] bg-[#F4F0FA] p-7 shadow-[0_2px_5px_rgba(33,23,47,0.04)] transition-shadow duration-200 hover:shadow-[0_8px_24px_rgba(33,23,47,0.08)] motion-reduce:transition-none ${
                  isFeatured ? "xl:col-span-6 lg:p-8" : "xl:col-span-3"
                }`}
              >
                <h3 className={`font-semibold leading-8 text-[#21172F] ${isFeatured ? "text-xl sm:text-2xl sm:leading-9" : "text-xl"}`}>
                  {feature.title}
                </h3>
                <p className="mt-3 max-w-[490px] text-[15px] leading-7 text-[#6B6476]">
                  {feature.description}
                </p>
                <div aria-hidden="true" className="mt-auto flex justify-end pt-4">
                  <Image
                    src={`/feature-icons/${featureIllustrations[index]}.svg`}
                    alt=""
                    width={160}
                    height={160}
                    className={`pointer-events-none object-contain ${isFeatured ? "h-36 w-36" : "h-28 w-28"}`}
                  />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
