import type { LandingLanguage } from "./landing-language";

type CopyMap = {
  common: {
    signIn: string;
    signOut: string;
    getStarted: string;
    openMainMenu: string;
    closeMainMenu: string;
    browseStore: string;
    browseThemes: string;
    viewPricing: string;
    allCategories: string;
  };
  nav: {
    themes: string;
    features: string;
    pricing: string;
    faq: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    titleFirst: string;
    titleSecond: string;
    subtitle: string;
    cta: string;
    demo: string;
  };
  features: {
    eyebrow: string;
    title: string;
    subtitle: string;
    channelsTitle?: string;
    steps: Array<{
      step: string;
      title: string;
      description: string;
      cta: string;
    }>;
  };
  product: {
    title: string;
    subtitle: string;
    cards: Array<{ title: string; description: string }>;
  };
  choose: {
    title: string;
    subtitle: string;
    cta: string;
    headline: string;
    description: string;
  };
  analytics: {
    title: string;
    cards: Array<{ domain: string; quote: string; author: string; role: string }>;
  };
  integrations: {
    title: string;
    subtitle: string;
    cta: string;
    cards: Array<{ title: string; description: string }>;
  };
  blog: {
    sections: Array<{
      titleLines: string;
      buttonLabel: string;
      points: Array<{ title: string; description: string }>;
    }>;
  };
  support: {
    eyebrow: string;
    title: string;
    subtitle: string;
    channelsTitle?: string;
    cards: Array<{
      label: string;
      title: string;
      description: string;
      action: string;
    }>;
    note: string;
    action: string;
    contact: {
      eyebrow: string;
      title: string;
      description: string;
      phone: string;
      availability: string;
      action: string;
    };
  };
  realityCheck: {
    eyebrow: string;
    title: string;
    subtitle: string;
    savingsLabel: string;
    savingsValue: string;
    savingsNote: string;
    comparisonHeading: string;
    marketHeading: string;
    includedHeading: string;
    rows: Array<{
      feature: string;
      marketCost: string;
      marketNote: string;
      included: string;
    }>;
  };
  metaAds: {
    eyebrow: string;
    title: string;
    subtitle: string;
    stats: Array<{ label: string; value: string }>;
    campaigns: Array<{ name: string; result: string; status: string }>;
    points: Array<{ title: string; description: string }>;
  };
  courierConnect: {
    eyebrow: string;
    title: string;
    subtitle: string;
    providers: string[];
    steps: Array<{ title: string; description: string }>;
    orderLabel: string;
    orderStatus: string;
    orderAction: string;
  };
  omnichannel: {
    eyebrow: string;
    title: string;
    subtitle: string;
    syncLabel: string;
    statLabels: string[];
    features: Array<{ title: string; description: string }>;
    footerLabel: string;
  };
  groupPurchase: {
    eyebrow: string;
    title: string;
    subtitle: string;
    productLabel: string;
    productName: string;
    joinedLabel: string;
    discountLabel: string;
    tiers: Array<{ members: string; discount: string }>;
    action: string;
    note: string;
  };
  brands: {
    eyebrow: string;
    title: string;
    subtitle: string;
    names: string[];
  };
  templateCta: {
    eyebrow: string;
    title: string;
    subtitle: string;
    action: string;
  };
  referral: {
    eyebrow: string;
    title: string;
    subtitle: string;
    copyAction: string;
    steps: Array<{ title: string; description: string }>;
    note: string;
    chartTitle: string;
    chartValue: string;
    chartCaption: string;
  };
  cta: {
    eyebrow: string;
    title: string;
    subtitle: string;
    cta: string;
  };
  templates: {
    eyebrow: string;
    title: string;
    subtitle: string;
    browseStore: string;
    noTemplates: string;
    noTemplatesDescription: string;
    templateLabel: string;
    previewLabel: string;
    previewComingSoon: string;
    categoryLabel: string;
    exploreNow: string;
    pages: string;
    sections: string;
    actions: string;
    pricePrefix: string;
    freeBadge?: string;
    paidBadge?: string;
    setupEyebrow?: string;
    setupTitle?: string;
    setupSubtitle?: string;
    loadingTitle?: string;
    loadingSubtitle?: string;
    categoryTitle?: string;
    categorySearch?: string;
    templateSelection?: string;
    useTheme?: string;
    chooseTemplate?: string;
    purchase?: string;
    allThemes?: string;
    noThemeFound?: string;
    redirecting?: string;
    plan?: string;
    free?: string;
    searchLabel?: string;
    filterLabel?: string;
    themesSuffix?: string;
    backToThemes?: string;
    previewLoading?: string;
    previewNotSelected?: string;
    previewNotFound?: string;
    buyTemplate?: string;
    templatePrice?: string;
    planPrice?: string;
    total?: string;
    processing?: string;
    continuePayment?: string;
    noExtraFields?: string;
    manual?: string;
    auto?: string;
  };
  faq: {
    title: string;
    subtitle: string;
    items: Array<{ question: string; answer: string }>;
  };
  pricing: {
    title: string;
    subtitle: string;
    monthly: string;
    yearly: string;
    livePlans: string;
    freePlans: string;
    topPaidPlan: string;
    noActivePlans: string;
    noActivePlansDescription: string;
    plans: Array<{
      billingLabel: string;
      ctaLabel: string;
      description: string;
      featureLabels: string[];
      planName: string;
      freeLabel: string;
      perOrderLabel: string;
      trialLabel: string;
    }>;
  };
  featuresPage: {
    title: string;
    subtitle: string;
    cards: Array<{ title: string; description: string }>;
  };
  domain: {
    heroTitle: string;
    heroSubtitle: string;
    setupTitle: string;
    setupSubtitle: string;
    supportTitle: string;
    supportSubtitle: string;
  };
  store: {
    title: string;
    subtitle: string;
    cta: string;
    searchPlaceholder: string;
    previewLabel: string;
    livePreview: string;
    noTemplates: string;
    noTemplatesDescription: string;
    useTheme?: string;
    selecting?: string;
  };
  auth: {
    signIn: string;
    register: string;
    logout: string;
    emailOrPhone: string;
    password: string;
    confirmPassword: string;
    phone: string;
    rememberMe: string;
    forgotPassword: string;
  };
  footer: {
    resources: string;
    features: string;
    solutions: string;
    company: string;
    legal: string[];
    resourcesLinks: string[];
    featuresLinks: string[];
    solutionsLinks: string[];
    companyLinks: string[];
  };
};

const EN: CopyMap = {
  common: {
    signIn: "Sign In",
    signOut: "Logout",
    getStarted: "Get started",
    openMainMenu: "Open main menu",
    closeMainMenu: "Close main menu",
    browseStore: "Browse store",
    browseThemes: "Browse themes",
    viewPricing: "View Pricing",
    allCategories: "All Categories",
  },
  nav: {
    themes: "Themes",
    features: "Features",
    pricing: "Pricing",
    faq: "FAQ",
  },
  hero: {
    eyebrow: "One clear view of your business",
    title: "Sell more. Manage less.",
    titleFirst: "Sell more.",
    titleSecond: "Manage less.",
    subtitle: "Storefront, orders, inventory, and AI - all in one place.",
    cta: "Create Your Store",
    demo: "View demo",
  },
  features: {
    eyebrow: "Support",
    title: "From signup to sale - in four simple steps",
    subtitle: "No matter your business size, we make it simple to launch, manage and grow - with support at every step.",
    channelsTitle: "Support channels",
    steps: [
      {
        step: "S / 1",
        title: "Subscription",
        description: "Choose a plan that fits your business from a solo seller just starting out to a multi-warehouse brand ready to scale. No hidden setup fees, upgrade anytime as you grow.",
        cta: "View Pricing",
      },
      {
        step: "S / 2",
        title: "Create Store",
        description: "Pick a ready-made template or build your storefront from scratch with our drag-and-drop home page builder. Add products, set up multi-language and multi-currency, and go live in minutes.",
        cta: "Start Building",
      },
      {
        step: "S / 3",
        title: "Organize Store",
        description: "Set up inventory across multiple warehouses, configure shipping and COD charges by area, connect couriers, and manage discounts, bundles, and referral rules from one dashboard.",
        cta: "Explore Dashboard",
      },
      {
        step: "S / 4",
        title: "Enjoy the Sale",
        description: "Sit back as orders roll in. Track everything from payments to delivery, get AI-powered sales reports, and let your assistant handle the busywork while you focus on growth.",
        cta: "See AI Reports",
      },
    ],
  },
  product: {
    title: "Meet your AI agents - all talent, zero overhead",
    subtitle: "Build, manage, market and grow your business with AI agents working behind the scenes.",
    cards: [
      { title: "Product Description & SEO Content", description: "Instantly generate SEO-friendly product titles and descriptions with AI - no copywriting needed." },
      { title: "Smart Sales Reports", description: "AI analyzes your sales, stock, and trends to tell you exactly what is working and what needs attention." },
      { title: "Auto Customer Reply", description: "Answer common customer questions instantly, 24/7, so missed messages and manual replies do not slow your team down." },
      { title: "Store Setup Assistant", description: "Get AI suggestions on layout, product placement, and setup decisions while you build your storefront." },
    ],
  },
  choose: {
    title: "Sell everywhere your customers are",
    subtitle: "Sell your products in more places in store, on the go, on your ecommerce website and on leading marketplaces, all synced to one dashboard.",
    cta: "Get started",
    headline: "Build a Store That Represents Your Brand",
    description: "Create a beautiful online storefront using professionally designed templates and a drag-and-drop homepage builder. No coding required.",
  },
  analytics: {
    title: "See What Businesses Built With Our Platform",
    cards: [
      { domain: "urbanstyle.com", quote: "We launched our online store in just a few days and now manage orders, inventory, courier bookings, and customer support from one dashboard. The AI reports help us make smarter business decisions every week.", author: "Arafat Hossain", role: "Founder, Urban Style" },
      { domain: "glowbeauty.com", quote: "Before switching, we managed everything manually. Now orders, warehouse stock, invoices, and deliveries are fully organized. It's like having an operations team built into the software.", author: "Nusrat Jahan", role: "Operations Manager" },
      { domain: "phil-makes-stuff.com", quote: "With limited time on my hands, e-Nex allowed me to create a professional-looking site with full e-commerce functionality easily. It's been an incredibly smooth experience, from receiving commission requests to fulfilling orders.", author: "Philip Holdsworth", role: "Store Owner" },
    ],
  },
  integrations: {
    title: "Everything You Need to Run & Grow Your eCommerce Business",
    subtitle: "From launching your storefront to managing inventory, fulfilling orders, automating marketing, and making smarter decisions with AI - our all-in-one Commerce OS gives you every tool needed to scale your business from a single dashboard.",
    cta: "Get started",
    cards: [
      { title: "Smart Storefront Builder", description: "Launch a professional online store with customizable templates, a visual homepage builder, multi-language support, and multi-currency selling without writing code." },
      { title: "Orders & Payments", description: "Manage every order from checkout to delivery. Track payments, generate invoices, monitor shipping status, and handle returns from one organized workspace." },
      { title: "Inventory & Warehouses", description: "Monitor stock in real time, organize products across multiple warehouses, prevent overselling, and simplify inventory operations as your business grows." },
      { title: "Marketing & Sales Growth", description: "Increase conversions with bundle offers, referral campaigns, custom discounts, group sales, and one-click channel integrations for growth." },
      { title: "AI Business Assistant", description: "Ask questions in plain language and receive instant business insights, AI-powered reports, sales summaries, inventory recommendations, and smarter decision support." },
      { title: "Shipping & Logistics", description: "Automate deliveries with built-in courier booking, area-based shipping rules, COD charge management, SMS notifications, and real-time order tracking." },
    ],
  },
  blog: {
    sections: [
      {
        titleLines: "Sell Smarter with POS Synced to Your Online Store",
        buttonLabel: "Shop POS",
        points: [
          { title: "Everything in One Place", description: "Manage orders, inventory, customers, payments, warehouses, and deliveries from a single dashboard with no switching between multiple tools or spreadsheets." },
          { title: "AI That Helps You Make Better Decisions", description: "Get AI-powered reports, sales insights, low-stock alerts, and business recommendations to make faster, data-driven decisions every day." },
          { title: "Built to Scale with Your Business", description: "Whether you are managing one store or multiple warehouses, our platform grows with your business through powerful automation and centralized operations." },
        ],
      },
      {
        titleLines: "One Dashboard. Complete Commerce Control.",
        buttonLabel: "Setup your Store",
        points: [
          { title: "Manage Every Order with Confidence", description: "Track orders, process payments, generate invoices, monitor deliveries, and handle returns all from a single, organized workspace." },
          { title: "Stay in Control of Your Inventory", description: "Monitor stock levels across multiple warehouses, receive low-stock alerts, and prevent overselling with real-time inventory tracking." },
          { title: "AI Insights That Drive Growth", description: "Ask AI business questions, generate instant reports, discover sales trends, and make smarter decisions with actionable recommendations." },
          { title: "Everything Connected, Nothing Missed", description: "From customers and suppliers to courier bookings, SMS analytics, and marketing integrations, manage every part of your business without switching platforms." },
        ],
      },
      {
        titleLines: "Everything you need to sell smarter online",
        buttonLabel: "Explore Resources",
        points: [
          { title: "Launch your store the right way", description: "From choosing a template to setting up payments and shipping, get a step-by-step guide to going live fast." },
          { title: "Storefront design ideas", description: "See real storefronts built on our platform for inspiration from home pages, product pages, and layouts that actually convert." },
          { title: "AI in eCommerce", description: "Discover how AI can write your product descriptions, generate sales reports, and reply to customers so you spend less time on busywork." },
        ],
      },
    ],
  },
  support: {
    eyebrow: "Support that stays close",
    title: "Support that fits the way you work.",
    subtitle: "Talk to us through the channel that feels easiest for you—from a quick message to a focused walkthrough.",
    channelsTitle: "Choose a way to reach us.",
    cards: [
      {
        label: "01 / CHAT",
        title: "WhatsApp",
        description: "Quick questions, setup guidance, and screenshot-based help.",
        action: "Message us",
      },
      {
        label: "02 / CALL",
        title: "Phone support",
        description: "A direct answer when you need to talk something through.",
        action: "Call the team",
      },
      {
        label: "03 / MEET",
        title: "Google Meet",
        description: "A focused walkthrough of your storefront or dashboard.",
        action: "Request a meeting",
      },
    ],
    note: "Office visit",
    action: "See how it works",
    contact: {
      eyebrow: "Direct support",
      title: "Need to speak with us now?",
      description: "Call or send a WhatsApp message and our team will point you in the right direction.",
      phone: "01763-608800",
      availability: "Available during support hours",
      action: "Call now",
    },
  },
  realityCheck: {
    eyebrow: "Look at the full picture",
    title: "One platform. Fewer separate bills.",
    subtitle: "When hosting, analytics, and everyday business tools live in different places, the small costs add up. e-Nex brings the core pieces into one place from the start.",
    savingsLabel: "Less overhead to manage",
    savingsValue: "More value, from day one",
    savingsNote: "one workspace for the essentials",
    comparisonHeading: "What your store needs",
    marketHeading: "Usually extra",
    includedHeading: "e-Nex",
    rows: [
      { feature: "Store analytics", marketCost: "Add-on fee", marketNote: "Often separate", included: "Included" },
      { feature: "Reliable infrastructure", marketCost: "Recurring fee", marketNote: "Based on usage", included: "Ready to use" },
      { feature: "Business automations", marketCost: "Custom quote", marketNote: "Extra tools", included: "Built in" },
    ],
  },
  metaAds: {
    eyebrow: "Marketing intelligence",
    title: "Make every campaign easier to understand.",
    subtitle: "Connect Meta Ads with your store and see spend, sales, and return in one practical view—without switching between tools.",
    stats: [
      { label: "Ad spend", value: "$250.50" },
      { label: "Sales", value: "$1,084" },
      { label: "Return", value: "4.2x" },
    ],
    campaigns: [
      { name: "Eid collection", result: "4.2x return", status: "Running" },
      { name: "New customers", result: "3.8x return", status: "Running" },
      { name: "Old stock", result: "Paused", status: "Review" },
    ],
    points: [
      { title: "One view for the important numbers", description: "Spend, sales, and return stay together with your store data." },
      { title: "See what deserves more budget", description: "Compare campaigns by outcome, not just by clicks." },
      { title: "Act before the budget drifts", description: "Spot weak campaigns and pause them from the same workspace." },
    ],
  },
  courierConnect: {
    eyebrow: "Plug-and-play delivery",
    title: "Ship orders without the busywork.",
    subtitle: "Connect the courier services you already use and keep booking, labels, and delivery updates close to your orders.",
    providers: ["Pathao", "Steadfast", "RedX", "Paperfly"],
    steps: [
      { title: "Connect once", description: "Add your courier details from the dashboard." },
      { title: "Send in bulk", description: "Select orders and create bookings together." },
      { title: "Stay updated", description: "Keep delivery status connected to each order." },
    ],
    orderLabel: "Ready to send",
    orderStatus: "12 orders selected",
    orderAction: "Create booking",
  },
  omnichannel: {
    eyebrow: "One stock, every channel",
    title: "Your showroom and online store, working together.",
    subtitle: "Sell from the counter or from your website while your stock stays in sync. One product list, one view of every sale.",
    syncLabel: "Stock updated",
    statLabels: ["Showroom sales", "Online orders", "Available stock"],
    features: [
      { title: "Sell at the counter", description: "Use a simple POS flow for walk-in customers and quick checkout." },
      { title: "Keep stock aligned", description: "A sale in one channel updates availability in the other." },
      { title: "See the whole day", description: "Bring showroom and online sales into one daily overview." },
    ],
    footerLabel: "Works with your daily store setup",
  },
  groupPurchase: {
    eyebrow: "Buy together, save together",
    title: "More people. Better price.",
    subtitle: "Create a group around a product, invite friends or customers, and unlock a better discount as more people join.",
    productLabel: "Group offer",
    productName: "Everyday essentials bundle",
    joinedLabel: "people joined",
    discountLabel: "discount unlocked",
    tiers: [
      { members: "3 people", discount: "5% off" },
      { members: "5 people", discount: "10% off" },
      { members: "10 people", discount: "15% off" },
    ],
    action: "Start a group purchase",
    note: "Everyone in the group receives the unlocked price.",
  },
  brands: {
    eyebrow: "Made for growing brands",
    title: "Your store should feel like your brand.",
    subtitle: "From first launch to the next stage of growth, build a storefront customers remember.",
    names: ["FABRID", "AERO STEP", "FLONE.", "URBAN STYLE", "COTTON FAIR"],
  },
  templateCta: {
    eyebrow: "Custom storefront design",
    title: "Your brand deserves more than a template.",
    subtitle: "Tell us what you have in mind and our team will help shape a storefront around your products, customers, and way of working.",
    action: "Talk to our design team",
  },
  referral: {
    eyebrow: "Grow together",
    title: "Bring the right people to e-Nex.",
    subtitle: "Share your referral link with friends, partners, or business owners. When they join through your link, you can follow the referral and reward progress from your account.",
    copyAction: "Start referring",
    steps: [
      { title: "Share your link", description: "Send it to someone who is ready to build an online store." },
      { title: "They get started", description: "Their signup stays connected to your referral." },
      { title: "Track the progress", description: "See referral activity and rewards from your dashboard." },
    ],
    note: "A simple way to grow your network while helping another business get started.",
    chartTitle: "Referral overview",
    chartValue: "+28%",
    chartCaption: "more active referrals this month",
  },
  cta: {
    eyebrow: "Elevate your business",
    title: "Build, grow, and manage your business with e-Nex.",
    subtitle: "Launch a storefront that looks sharp, works smoothly, and is ready to grow with your business.",
    cta: "Get started",
  },
  templates: {
    eyebrow: "Templates",
    title: "Live ecommerce templates from backoffice",
    subtitle: "Browse the templates that are currently published in backoffice. When none are available, this section stays empty instead of showing placeholder content.",
    browseStore: "Browse store",
    noTemplates: "No templates found",
    noTemplatesDescription: "Publish ecommerce templates from backoffice and they will appear here automatically.",
    templateLabel: "Template",
    previewLabel: "Preview",
    previewComingSoon: "Preview coming soon",
    categoryLabel: "Category",
    exploreNow: "Explore Now",
    pages: "pages",
    sections: "sections",
    actions: "actions",
    pricePrefix: "BDT",
    freeBadge: "Free",
    paidBadge: "Paid",
    allThemes: "All themes",
    noThemeFound: "No theme found.",
    redirecting: "Redirecting...",
    chooseTemplate: "Choose This Template",
    plan: "Plan",
    free: "Free",
    searchLabel: "Theme search",
    filterLabel: "Filter themes",
    themesSuffix: "themes",
    backToThemes: "Back to themes",
    previewLoading: "Loading template preview",
    previewNotSelected: "Template preview not selected",
    previewNotFound: "Template preview not found",
    buyTemplate: "Buy this template",
    templatePrice: "Template price",
    planPrice: "Plan price",
    total: "Total",
    processing: "Processing...",
    continuePayment: "Continue to payment",
    noExtraFields: "No extra fields required.",
    manual: "Manual",
    auto: "Auto",
    setupEyebrow: "\u0986\u09aa\u09a8\u09be\u09b0 \u09aa\u09cd\u09b2\u09cd\u09af\u09be\u09a8\u09c7 \u0985\u09a8\u09cd\u09a4\u09b0\u09cd\u09ad\u09c1\u0995\u09cd\u09a4",
    setupTitle: "\u0986\u09aa\u09a8\u09be\u09b0 \u09b8\u09cd\u099f\u09cb\u09b0\u09c7\u09b0 \u09a5\u09bf\u09ae \u09a8\u09bf\u09b0\u09cd\u09ac\u09be\u099a\u09a8 \u0995\u09b0\u09c1\u09a8",
    setupSubtitle: "\u0986\u09aa\u09a8\u09be\u09b0 \u0995\u09c7\u09a8\u09be \u09aa\u09cd\u09b2\u09cd\u09af\u09be\u09a8\u09c7 \u09b8\u0982\u09af\u09c1\u0995\u09cd\u09a4 \u099f\u09c7\u09ae\u09aa\u09cd\u09b2\u09c7\u099f \u09a5\u09c7\u0995\u09c7 \u098f\u0995\u099f\u09bf \u09a8\u09bf\u09b0\u09cd\u09ac\u09be\u099a\u09a8 \u0995\u09b0\u09c1\u09a8\u0964",
    loadingTitle: "\u0986\u09aa\u09a8\u09be\u09b0 \u09b8\u09cd\u099f\u09cb\u09b0 \u09aa\u09cd\u09b0\u09b8\u09cd\u09a4\u09c1\u09a4 \u0995\u09b0\u09be \u09b9\u099a\u09cd\u099b\u09c7",
    loadingSubtitle: "\u0986\u09aa\u09a8\u09be\u09b0 \u0995\u09c7\u09a8\u09be \u09aa\u09cd\u09b2\u09cd\u09af\u09be\u09a8\u09c7 \u09b8\u0982\u09af\u09c1\u0995\u09cd\u09a4 \u099f\u09c7\u09ae\u09aa\u09cd\u09b2\u09c7\u099f \u09af\u09be\u099a\u09be\u0987 \u0995\u09b0\u09be \u09b9\u099a\u09cd\u099b\u09c7\u0964",
    categoryTitle: "\u0995\u09cd\u09af\u09be\u099f\u09be\u0997\u09b0\u09bf \u098f\u09ac\u0982 \u09b8\u09cd\u099f\u09be\u09b0\u09cd\u099f\u09be\u09b0 \u099f\u09c7\u09ae\u09aa\u09cd\u09b2\u09c7\u099f \u09ac\u09c7\u099b\u09c7 \u09a8\u09bf\u09a8",
    categorySearch: "\u09ac\u09cd\u09af\u09ac\u09b8\u09be\u09b0 \u0995\u09cd\u09af\u09be\u099f\u09be\u0997\u09b0\u09bf \u0996\u09c1\u0981\u099c\u09c1\u09a8",
    templateSelection: "\u099f\u09c7\u09ae\u09aa\u09cd\u09b2\u09c7\u099f \u09a8\u09bf\u09b0\u09cd\u09ac\u09be\u099a\u09a8",
    useTheme: "\u098f\u0987 \u09a5\u09bf\u09ae\u099f\u09bf \u09ac\u09cd\u09af\u09ac\u09b9\u09be\u09b0 \u0995\u09b0\u09c1\u09a8",
    purchase: "\u0995\u09bf\u09a8\u09c1\u09a8",
  },
  faq: {
    "title": "Frequently asked questions",
    "subtitle": "What you need to know about starting and running your store with Easycom.",
    "items": [
      {
        "question": "What is Easycom?",
        "answer": "Easycom is an ecommerce SaaS platform. It brings your storefront, products, orders, payments, inventory, and business reports into one dashboard."
      },
      {
        "question": "Do I need coding skills to create my store?",
        "answer": "No. Choose a ready-made template or use the visual homepage builder, add your products, and configure your store settings."
      },
      {
        "question": "How do I choose a subscription plan?",
        "answer": "Compare the plans on the pricing page and choose one that fits your business. Features, user access, and inventory or warehouse limits depend on the selected plan."
      },
      {
        "question": "Can I use my own domain?",
        "answer": "Yes. During store setup, you can choose a storefront address or connect a custom domain. Custom-domain access depends on your plan."
      },
      {
        "question": "How do I manage orders and payments?",
        "answer": "Use your dashboard to follow orders, monitor payment status, generate invoices, and handle returns or exchanges. Customers can also follow orders through the public tracking page."
      },
      {
        "question": "Can I manage stock in multiple warehouses?",
        "answer": "Yes. Organize your products and track inventory across warehouses from one dashboard. The number of warehouses and inventory items available depends on your plan."
      },
      {
        "question": "Can I connect couriers and manage delivery charges?",
        "answer": "You can connect supported couriers, book deliveries, and configure area-based shipping and COD charges from your dashboard."
      },
      {
        "question": "Does Easycom provide sales reports?",
        "answer": "Yes. Sales reports help you understand business performance. AI reports and assistant features are available on plans that include them."
      },
      {
        "question": "How can I get help with my store?",
        "answer": "Call or message our support team on WhatsApp using the contact buttons below. We can guide you through store setup and platform use."
      }
    ]
  },
  pricing: {
    title: "Plans that grow with your Ecommerce Business.",
    subtitle: "Choose the perfect plan to launch your store, manage operations, and scale your business with confidence no matter where you are in your journey.",
    monthly: "Monthly",
    yearly: "Yearly",
    livePlans: "Live plans",
    freePlans: "Free plans",
    topPaidPlan: "Top paid plan",
    noActivePlans: "No active plans found",
    noActivePlansDescription: "Enable plans from backoffice and they will appear here automatically.",
    plans: [],
  },
  featuresPage: {
    title: "Powerful Features for Modern Ecommerce",
    subtitle: "Everything you need to build, manage, automate, and grow your online business, all in one powerful ecommerce platform.",
    cards: [
      { title: "Individual E-Commerce Dynamic Site", description: "Launch your own branded storefront with templates, a visual builder, and language and currency support." },
      { title: "Order Tracking + Public Tracking Page", description: "Keep customers informed with order status updates and a public tracking page." },
      { title: "Online Order & Payment Management", description: "Manage orders, payments, returns, and exchanges together in one organized workspace." },
      { title: "Inventory & Stock Management", description: "Keep product stock organized and monitor availability as orders arrive." },
      { title: "Multi-Warehouse Management", description: "Manage inventory across multiple warehouses from one dashboard." },
      { title: "Invoice & Delivery Management", description: "Generate invoices, connect couriers, and manage shipping and COD charges." },
      { title: "Customer Management", description: "Keep customer details and order history together for easier service." },
      { title: "Sales Analytics Management", description: "Understand sales performance and use reports to guide your next decision." },
      { title: "Vendor / Supplier Management", description: "Organize supplier details and coordinate purchasing in one place." },
    ],
  },
  domain: {
    heroTitle: "Set up your storefront domain",
    heroSubtitle: "Connect a domain, configure DNS, and launch your storefront with confidence.",
    setupTitle: "Domain setup",
    setupSubtitle: "Add your domain and follow the DNS instructions to point it to your landing storefront.",
    supportTitle: "Need help?",
    supportSubtitle: "Our support team can help you with domain setup, SSL, and DNS troubleshooting.",
  },
  store: {
    title: "Choose the right ecommerce template",
    subtitle: "Search a category, preview matching templates, and pick the storefront that fits your business.",
    cta: "Open live storefront preview",
    searchPlaceholder: "Search business category",
    previewLabel: "Preview",
    livePreview: "Open live storefront preview",
    noTemplates: "No ecommerce templates available",
    noTemplatesDescription: "Checking live ecommerce template data from the API...",
    useTheme: "Use this template",
    selecting: "Setting up your store...",
  },
  auth: {
    signIn: "Sign In",
    register: "Get started",
    logout: "Logout",
    emailOrPhone: "Email or Phone",
    password: "Password",
    confirmPassword: "Confirm Password",
    phone: "Phone",
    rememberMe: "Remember me",
    forgotPassword: "Forgot password?",
  },
  footer: {
    resources: "Resources",
    features: "Features",
    solutions: "Solutions",
    company: "Company",
    legal: ["Privacy", "Terms", "DPA"],
    resourcesLinks: ["Help Center", "Documentation", "Getting Started", "Feature Guide", "FAQs", "Blog", "Customer Stories", "Contact Support"],
    featuresLinks: ["AI Assistant", "AI Reports", "Store Builder", "POS", "Order Management", "Inventory Management", "Multi-Warehouse"],
    solutionsLinks: ["For Small Businesses", "For Growing Brands", "For Retailers", "For Multi-Warehouse Businesses", "For D2C Brands", "For Agencies & Resellers"],
    companyLinks: ["About", "Pricing", "Themes", "Become a Partner", "Careers"],
  },
};

const BN: CopyMap = {
  common: {
    signIn: "সাইন ইন",
    signOut: "লগ আউট",
    getStarted: "শুরু করুন",
    openMainMenu: "মেইন মেনু খুলুন",
    closeMainMenu: "মেইন মেনু বন্ধ করুন",
    browseStore: "স্টোর দেখুন",
    browseThemes: "থিম দেখুন",
    viewPricing: "মূল্য দেখুন",
    allCategories: "সব ক্যাটাগরি",
  },
  nav: {
    themes: "থিম",
    features: "ফিচার",
    pricing: "প্রাইসিং",
    faq: "প্রশ্নোত্তর",
  },
  hero: {
    eyebrow: "বাংলাদেশি ব্যবসার জন্য তৈরি",
    title: "অনলাইনে বিক্রি বাড়ান ব্যবসা চালান সহজে",
    titleFirst: "অনলাইনে বিক্রি বাড়ান",
    titleSecond: "ব্যবসা চালান সহজে",
    subtitle: "স্টোর, অর্ডার, পেমেন্ট, ইনভেন্টরি ও কাস্টমার—সবকিছু এক ড্যাশবোর্ড থেকে সহজে ম্যানেজ করুন।",
    cta: "আপনার স্টোর তৈরি করুন",
    demo: "ডেমো দেখুন",
  },
  features: {
    eyebrow: "সাপোর্ট",
    title: "সাইনআপ থেকে সেল - চারটি সহজ ধাপে",
    subtitle: "আপনার ব্যবসার আকার যাই হোক না কেন, লঞ্চ, ম্যানেজ এবং গ্রো করা সহজ করে দিই - প্রতিটি ধাপে সাপোর্টসহ।",
    steps: [
      {
        step: "ধাপ / ১",
        title: "সাবস্ক্রিপশন",
        description: "আপনার ব্যবসার জন্য উপযুক্ত প্ল্যান বেছে নিন - নতুন সেলার থেকে শুরু করে স্কেল করতে প্রস্তুত মাল্টি-ওয়্যারহাউস ব্র্যান্ড পর্যন্ত। কোনো লুকানো সেটআপ ফি নেই, বড় হতে থাকলে যেকোনো সময় আপগ্রেড করুন।",
        cta: "মূল্য দেখুন",
      },
      {
        step: "ধাপ / ২",
        title: "স্টোর তৈরি করুন",
        description: "রেডি-মেড টেমপ্লেট নিন বা আমাদের ড্র্যাগ-অ্যান্ড-ড্রপ হোমপেজ বিল্ডার দিয়ে একদম শুরু থেকে স্টোরফ্রন্ট বানান। প্রোডাক্ট যোগ করুন, মাল্টি-ল্যাঙ্গুয়েজ ও মাল্টি-কারেন্সি সেট করুন, আর কয়েক মিনিটেই লাইভ হয়ে যান।",
        cta: "বিল্ড শুরু করুন",
      },
      {
        step: "ধাপ / ৩",
        title: "স্টোর সাজান",
        description: "একাধিক ওয়্যারহাউসে ইনভেন্টরি সেট করুন, এলাকা অনুযায়ী শিপিং ও COD চার্জ কনফিগার করুন, কুরিয়ার যুক্ত করুন, আর ডিসকাউন্ট, বান্ডেল ও রেফারেল রুল এক ড্যাশবোর্ড থেকেই ম্যানেজ করুন।",
        cta: "ড্যাশবোর্ড দেখুন",
      },
      {
        step: "ধাপ / ৪",
        title: "বিক্রি উপভোগ করুন",
        description: "অর্ডার আসতে থাকুক, আপনি আরাম করুন। পেমেন্ট থেকে ডেলিভারি পর্যন্ত সব ট্র্যাক করুন, AI-চালিত সেলস রিপোর্ট নিন, আর গ্রোথে ফোকাস করতে সহকারীকে বাকি কাজ করতে দিন।",
        cta: "AI রিপোর্ট দেখুন",
      },
    ],
  },
  product: {
    title: "আপনার AI এজেন্টদের সাথে পরিচিত হোন - ট্যালেন্ট আছে, ওভারহেড নেই",
    subtitle: "ব্যাকগ্রাউন্ডে কাজ করা AI এজেন্টদের সঙ্গে আপনার ব্যবসা তৈরি, ম্যানেজ, মার্কেট এবং গ্রো করুন।",
    cards: [
      { title: "প্রোডাক্ট বর্ণনা ও SEO কনটেন্ট", description: "AI দিয়ে সাথে সাথে SEO-ফ্রেন্ডলি প্রোডাক্ট টাইটেল ও বর্ণনা তৈরি করুন - আলাদা কপিরাইটিংয়ের দরকার নেই।" },
      { title: "স্মার্ট সেলস রিপোর্ট", description: "AI আপনার সেলস, স্টক আর ট্রেন্ড বিশ্লেষণ করে বলে দেয় কী ভালো চলছে আর কীতে নজর দরকার।" },
      { title: "অটো কাস্টমার রিপ্লাই", description: "সাধারণ কাস্টমার প্রশ্নের উত্তর ২৪/৭ সঙ্গে সঙ্গে দিন, যাতে মিসড মেসেজ বা ম্যানুয়াল রিপ্লাই টিমকে ধীর না করে।" },
      { title: "স্টোর সেটআপ অ্যাসিস্ট্যান্ট", description: "স্টোরফ্রন্ট বানানোর সময় লেআউট, প্রোডাক্ট প্লেসমেন্ট আর সেটআপ সিদ্ধান্তে AI সাজেশন নিন।" },
    ],
  },
  choose: {
    title: "আপনার গ্রাহক যেখানে আছে, সেখানেই বিক্রি করুন",
    subtitle: "স্টোরে, চলার পথে, ই-কমার্স ওয়েবসাইটে এবং শীর্ষ মার্কেটপ্লেসে আপনার পণ্য বিক্রি করুন - সব এক ড্যাশবোর্ডে সিঙ্ক করা থাকে।",
    cta: "শুরু করুন",
    headline: "আপনার ব্র্যান্ডকে তুলে ধরে এমন স্টোর বানান",
    description: "প্রফেশনালি ডিজাইন করা টেমপ্লেট এবং ড্র্যাগ-অ্যান্ড-ড্রপ হোমপেজ বিল্ডার ব্যবহার করে সুন্দর অনলাইন স্টোরফ্রন্ট তৈরি করুন। কোডিং লাগবে না।",
  },
  analytics: {
    title: "আমাদের প্ল্যাটফর্মে তৈরি ব্যবসাগুলো দেখুন",
    cards: [
      { domain: "urbanstyle.com", quote: "আমরা মাত্র কয়েক দিনের মধ্যে অনলাইন স্টোর চালু করেছি, আর এখন অর্ডার, ইনভেন্টরি, কুরিয়ার বুকিং ও কাস্টমার সাপোর্ট এক ড্যাশবোর্ড থেকেই ম্যানেজ করি। AI রিপোর্টগুলো প্রতি সপ্তাহে আরও ভালো সিদ্ধান্ত নিতে সাহায্য করে।", author: "আরাফাত হোসেন", role: "প্রতিষ্ঠাতা, Urban Style" },
      { domain: "glowbeauty.com", quote: "আগে সবকিছু ম্যানুয়ালি চালাতাম। এখন অর্ডার, ওয়্যারহাউস স্টক, ইনভয়েস আর ডেলিভারি পুরোপুরি গোছানো। যেন সফটওয়্যারের ভেতরেই একটা অপারেশন টিম আছে।", author: "নুসরাত জাহান", role: "অপারেশনস ম্যানেজার" },
      { domain: "phil-makes-stuff.com", quote: "সময় কম থাকায় e-Nex আমাকে সহজেই প্রফেশনাল লুকের একটা সাইট বানাতে সাহায্য করেছে, যেখানে পূর্ণ ই-কমার্স ফাংশনালিটি আছে। কমিশন রিকোয়েস্ট থেকে অর্ডার ফালফিলমেন্ট - সবই খুব স্মুথ ছিল।", author: "ফিলিপ হল্ডসওর্থ", role: "স্টোর ওনার" },
    ],
  },
  integrations: {
    title: "আপনার ই-কমার্স ব্যবসা চালাতে ও বড় করতে যা যা দরকার সবই",
    subtitle: "স্টোরফ্রন্ট লঞ্চ করা থেকে শুরু করে ইনভেন্টরি, অর্ডার, মার্কেটিং অটোমেশন আর AI-চালিত সিদ্ধান্ত - আমাদের অল-ইন-ওয়ান Commerce OS একটি ড্যাশবোর্ডেই সব টুল দেয়।",
    cta: "শুরু করুন",
    cards: [
      { title: "স্মার্ট স্টোরফ্রন্ট বিল্ডার", description: "কোড না লিখেই কাস্টমাইজেবল টেমপ্লেট, ভিজ্যুয়াল হোমপেজ বিল্ডার, মাল্টি-ল্যাঙ্গুয়েজ সাপোর্ট এবং মাল্টি-কারেন্সি সেলিংসহ প্রফেশনাল অনলাইন স্টোর চালু করুন।" },
      { title: "অর্ডার ও পেমেন্ট", description: "চেকআউট থেকে ডেলিভারি পর্যন্ত প্রতিটি অর্ডার ম্যানেজ করুন। পেমেন্ট ট্র্যাক করুন, ইনভয়েস তৈরি করুন, শিপিং স্ট্যাটাস দেখুন, আর এক জায়গা থেকেই রিটার্ন সামলান।" },
      { title: "ইনভেন্টরি ও ওয়্যারহাউস", description: "রিয়েল টাইমে স্টক মনিটর করুন, একাধিক ওয়্যারহাউসে পণ্য সাজান, ওভারসেলিং ঠেকান, আর ব্যবসা বড় হওয়ার সঙ্গে সঙ্গে ইনভেন্টরি অপারেশন সহজ করুন।" },
      { title: "মার্কেটিং ও সেলস গ্রোথ", description: "বান্ডেল অফার, রেফারেল ক্যাম্পেইন, কাস্টম ডিসকাউন্ট, গ্রুপ সেল এবং এক-ক্লিক চ্যানেল ইন্টিগ্রেশনের মাধ্যমে কনভার্সন বাড়ান।" },
      { title: "AI বিজনেস অ্যাসিস্ট্যান্ট", description: "সহজ ভাষায় প্রশ্ন করুন এবং সঙ্গে সঙ্গে ব্যবসার ইনসাইট, AI রিপোর্ট, সেলস সামারি, ইনভেন্টরি সাজেশন ও আরও ভালো সিদ্ধান্ত নেওয়ার সহায়তা পান।" },
      { title: "শিপিং ও লজিস্টিকস", description: "বিল্ট-ইন কুরিয়ার বুকিং, এলাকা-ভিত্তিক শিপিং রুল, COD চার্জ ম্যানেজমেন্ট, SMS নোটিফিকেশন এবং রিয়েল-টাইম অর্ডার ট্র্যাকিং দিয়ে ডেলিভারি অটোমেট করুন।" },
    ],
  },
  blog: {
    sections: [
      {
        titleLines: "POS সিঙ্কসহ স্মার্টভাবে বিক্রি করুন",
        buttonLabel: "POS দেখুন",
        points: [
          { title: "সবকিছু এক জায়গায়", description: "একাধিক টুল বা স্প্রেডশিটে না গিয়ে একটি ড্যাশবোর্ড থেকেই অর্ডার, ইনভেন্টরি, কাস্টমার, পেমেন্ট, ওয়্যারহাউস আর ডেলিভারি ম্যানেজ করুন।" },
          { title: "ভালো সিদ্ধান্তে সাহায্য করে AI", description: "AI-চালিত রিপোর্ট, সেলস ইনসাইট, কম স্টক সতর্কতা এবং ব্যবসায়িক সাজেশন পান যাতে আপনি দ্রুত ও ডেটা-ভিত্তিক সিদ্ধান্ত নিতে পারেন।" },
          { title: "ব্যবসার সঙ্গে বড় হওয়ার জন্য তৈরি", description: "একটা স্টোর হোক বা একাধিক ওয়্যারহাউস, শক্তিশালী অটোমেশন ও কেন্দ্রীয় অপারেশনের মাধ্যমে আমাদের প্ল্যাটফর্ম আপনার ব্যবসার সঙ্গে বড় হয়।" },
        ],
      },
      {
        titleLines: "এক ড্যাশবোর্ড। সম্পূর্ণ কমার্স কন্ট্রোল।",
        buttonLabel: "স্টোর সেটআপ করুন",
        points: [
          { title: "আত্মবিশ্বাসের সঙ্গে অর্ডার ম্যানেজ করুন", description: "এক জায়গা থেকেই অর্ডার ট্র্যাক করুন, পেমেন্ট প্রসেস করুন, ইনভয়েস জেনারেট করুন, ডেলিভারি মনিটর করুন, আর রিটার্ন সামলান।" },
          { title: "ইনভেন্টরির উপর নিয়ন্ত্রণ রাখুন", description: "একাধিক ওয়্যারহাউসের স্টক লেভেল দেখুন, কম স্টক অ্যালার্ট পান, আর রিয়েল-টাইম ইনভেন্টরি ট্র্যাকিং দিয়ে ওভারসেলিং ঠেকান।" },
          { title: "গ্রোথ বাড়ায় এমন AI ইনসাইট", description: "AI-কে ব্যবসার প্রশ্ন করুন, তাৎক্ষণিক রিপোর্ট তৈরি করুন, সেলস ট্রেন্ড জানুন, আর actionable recommendation দিয়ে ভালো সিদ্ধান্ত নিন।" },
          { title: "সবকিছু সংযুক্ত, কিছুই মিস হবে না", description: "কাস্টমার, সাপ্লায়ার, কুরিয়ার বুকিং, SMS অ্যানালিটিক্স আর মার্কেটিং ইন্টিগ্রেশন - প্ল্যাটফর্ম বদলানো ছাড়াই সবকিছু ম্যানেজ করুন।" },
        ],
      },
      {
        titleLines: "অনলাইনে আরও স্মার্টভাবে বিক্রি করতে যা যা দরকার",
        buttonLabel: "রিসোর্স দেখুন",
        points: [
          { title: "সঠিকভাবে স্টোর চালু করুন", description: "টেমপ্লেট বেছে নেওয়া থেকে শুরু করে পেমেন্ট ও শিপিং সেটআপ পর্যন্ত, লাইভ যাওয়ার ধাপে ধাপে গাইড পান।" },
          { title: "স্টোরফ্রন্ট ডিজাইনের আইডিয়া", description: "আমাদের প্ল্যাটফর্মে তৈরি আসল স্টোরফ্রন্টগুলো দেখুন - হোমপেজ, প্রোডাক্ট পেজ, আর এমন লেআউট যা সত্যিই কনভার্ট করে।" },
          { title: "ই-কমার্সে AI", description: "AI কীভাবে আপনার প্রোডাক্ট ডিসক্রিপশন লেখে, সেলস রিপোর্ট বানায়, আর কাস্টমারের জবাব দেয় - তা জানুন, যাতে কম সময় ব্যয় হয়।" },
        ],
      },
    ],
  },
  support: {
    eyebrow: "যখন প্রয়োজন, তখনই সহায়তা",
    title: "আপনি যেভাবে কাজ করেন, সেভাবেই সাপোর্ট নিন।",
    subtitle: "দ্রুত মেসেজ থেকে নির্দিষ্ট walkthrough—আপনার জন্য সহজ যে মাধ্যমে, সেখানেই আমাদের সঙ্গে কথা বলুন।",
    channelsTitle: "যোগাযোগের জন্য একটি মাধ্যম বেছে নিন।",
    cards: [
      {
        label: "০১ / চ্যাট",
        title: "WhatsApp",
        description: "দ্রুত প্রশ্ন, সেটআপের দিকনির্দেশনা এবং স্ক্রিনশট শেয়ার করে সাহায্য নিন।",
        action: "মেসেজ করুন",
      },
      {
        label: "০২ / কল",
        title: "ফোন সাপোর্ট",
        description: "কোনো বিষয় সরাসরি বুঝে নিতে হলে টিমের সঙ্গে কথা বলুন।",
        action: "টিমকে কল করুন",
      },
      {
        label: "০৩ / মিট",
        title: "Google Meet",
        description: "স্টোরফ্রন্ট বা ড্যাশবোর্ড একসঙ্গে দেখে সমাধান নিন।",
        action: "মিটিং চাইুন",
      },
    ],
    note: "অফিস ভিজিট",
    action: "কীভাবে কাজ করে দেখুন",
    contact: {
      eyebrow: "সরাসরি সাপোর্ট",
      title: "এখনই কথা বলতে চান?",
      description: "কল করুন বা WhatsApp-এ মেসেজ দিন—আমাদের টিম আপনাকে সঠিক পথে গাইড করবে।",
      phone: "০১৭৬৩-৬০৮৮০০",
      availability: "সাপোর্ট আওয়ারে সেবা পাওয়া যায়",
      action: "এখনই কল করুন",
    },
  },
  realityCheck: {
    eyebrow: "পুরো ছবিটা দেখুন",
    title: "একটি প্ল্যাটফর্ম। কম আলাদা বিল।",
    subtitle: "হোস্টিং, অ্যানালিটিক্স এবং প্রতিদিনের ব্যবসার টুল আলাদা জায়গায় থাকলে ছোট ছোট খরচ যোগ হতে থাকে। e-Nex শুরু থেকেই প্রয়োজনীয় বিষয়গুলো এক জায়গায় রাখে।",
    savingsLabel: "কম ব্যবস্থাপনা খরচ",
    savingsValue: "শুরু থেকেই বেশি সুবিধা",
    savingsNote: "প্রয়োজনীয় সবকিছুর জন্য একটি workspace",
    comparisonHeading: "আপনার স্টোরের প্রয়োজন",
    marketHeading: "সাধারণত বাড়তি",
    includedHeading: "e-Nex",
    rows: [
      { feature: "স্টোর অ্যানালিটিক্স", marketCost: "অ্যাড-অন ফি", marketNote: "অনেক সময় আলাদা", included: "অন্তর্ভুক্ত" },
      { feature: "নির্ভরযোগ্য ইনফ্রাস্ট্রাকচার", marketCost: "নিয়মিত ফি", marketNote: "ব্যবহারের ওপর নির্ভরশীল", included: "ব্যবহারের জন্য প্রস্তুত" },
      { feature: "ব্যবসার অটোমেশন", marketCost: "কাস্টম কোট", marketNote: "অতিরিক্ত টুল", included: "বিল্ট-ইন" },
    ],
  },
  metaAds: {
    eyebrow: "মার্কেটিং ইন্টেলিজেন্স",
    title: "প্রতিটি ক্যাম্পেইনের ফলাফল সহজে বুঝুন।",
    subtitle: "Meta Ads আপনার স্টোরের সঙ্গে কানেক্ট করে খরচ, বিক্রি এবং রিটার্ন এক জায়গা থেকে দেখুন—বারবার টুল বদলানোর দরকার নেই।",
    stats: [
      { label: "অ্যাড খরচ", value: "$২৫০.৫০" },
      { label: "বিক্রি", value: "$১,০৮৪" },
      { label: "রিটার্ন", value: "৪.২x" },
    ],
    campaigns: [
      { name: "ঈদ কালেকশন", result: "৪.২x রিটার্ন", status: "চলছে" },
      { name: "নতুন কাস্টমার", result: "৩.৮x রিটার্ন", status: "চলছে" },
      { name: "পুরনো স্টক", result: "পজড", status: "রিভিউ" },
    ],
    points: [
      { title: "গুরুত্বপূর্ণ সংখ্যাগুলো এক জায়গায়", description: "খরচ, বিক্রি এবং রিটার্ন আপনার স্টোর ডাটার সঙ্গেই থাকছে।" },
      { title: "কোন ক্যাম্পেইনে বাজেট দেবেন বুঝুন", description: "শুধু ক্লিক নয়, ফলাফলের ভিত্তিতে ক্যাম্পেইন তুলনা করুন।" },
      { title: "বাজেট নষ্ট হওয়ার আগেই ব্যবস্থা নিন", description: "দুর্বল ক্যাম্পেইন একই workspace থেকে চিহ্নিত ও pause করুন।" },
    ],
  },
  courierConnect: {
    eyebrow: "সহজ কুরিয়ার কানেকশন",
    title: "অর্ডার পাঠান, বাড়তি ঝামেলা ছাড়াই।",
    subtitle: "আপনি যে কুরিয়ার ব্যবহার করেন সেগুলো কানেক্ট করুন—এক জায়গা থেকে বুকিং, লেবেল এবং ডেলিভারি আপডেট ম্যানেজ করুন।",
    providers: ["Pathao", "Steadfast", "RedX", "Paperfly"],
    steps: [
      { title: "একবার কানেক্ট করুন", description: "ড্যাশবোর্ড থেকেই কুরিয়ারের তথ্য যোগ করুন।" },
      { title: "একসঙ্গে পাঠান", description: "একাধিক অর্ডার সিলেক্ট করে একসঙ্গে বুকিং করুন।" },
      { title: "আপডেট দেখুন", description: "প্রতিটি অর্ডারের ডেলিভারি স্ট্যাটাস এক জায়গায় রাখুন।" },
    ],
    orderLabel: "পাঠানোর জন্য প্রস্তুত",
    orderStatus: "১২টি অর্ডার সিলেক্ট করা হয়েছে",
    orderAction: "বুকিং তৈরি করুন",
  },
  omnichannel: {
    eyebrow: "এক স্টক, সব চ্যানেলে",
    title: "শোরুম আর অনলাইন স্টোর—একসঙ্গেই কাজ করবে।",
    subtitle: "কাউন্টার বা ওয়েবসাইট—যেখান থেকেই বিক্রি করুন, স্টক এক জায়গায় আপডেট থাকবে। একটি প্রোডাক্ট লিস্ট, প্রতিটি বিক্রির পরিষ্কার হিসাব।",
    syncLabel: "স্টক আপডেট হয়েছে",
    statLabels: ["শোরুম বিক্রি", "অনলাইন অর্ডার", "বর্তমান স্টক"],
    features: [
      { title: "কাউন্টারে বিক্রি করুন", description: "walk-in কাস্টমারের জন্য সহজ POS flow এবং দ্রুত checkout ব্যবহার করুন।" },
      { title: "স্টক একসঙ্গে রাখুন", description: "এক চ্যানেলে বিক্রি হলে অন্য চ্যানেলের availability-ও আপডেট হবে।" },
      { title: "পুরো দিনের হিসাব দেখুন", description: "শোরুম ও অনলাইন বিক্রি এক জায়গায় এনে দিনের overview দেখুন।" },
    ],
    footerLabel: "আপনার প্রতিদিনের স্টোর সেটআপের সঙ্গে কাজ করে",
  },
  groupPurchase: {
    eyebrow: "একসঙ্গে কিনুন, একসঙ্গে সাশ্রয় করুন",
    title: "মানুষ যত বেশি, দাম তত ভালো।",
    subtitle: "একটি পণ্য ঘিরে গ্রুপ তৈরি করুন, বন্ধু বা কাস্টমারকে আমন্ত্রণ জানান, আর গ্রুপ বড় হওয়ার সঙ্গে আরও বেশি ছাড় পান।",
    productLabel: "গ্রুপ অফার",
    productName: "প্রতিদিনের প্রয়োজনীয় পণ্যের প্যাকেজ",
    joinedLabel: "জন যোগ দিয়েছেন",
    discountLabel: "ছাড় আনলক হয়েছে",
    tiers: [
      { members: "৩ জন", discount: "৫% ছাড়" },
      { members: "৫ জন", discount: "১০% ছাড়" },
      { members: "১০ জন", discount: "১৫% ছাড়" },
    ],
    action: "দলগত কেনাকাটা শুরু করুন",
    note: "গ্রুপে থাকা সবাই আনলক হওয়া দামে কিনতে পারবেন।",
  },
  brands: {
    eyebrow: "বাড়তে থাকা ব্র্যান্ডের জন্য",
    title: "আপনার স্টোর আপনার ব্র্যান্ডের মতোই হোক।",
    subtitle: "প্রথম লঞ্চ থেকে পরের ধাপের গ্রোথ—এমন একটি storefront তৈরি করুন, যা কাস্টমার মনে রাখবে।",
    names: ["FABRID", "AERO STEP", "FLONE.", "URBAN STYLE", "COTTON FAIR"],
  },
  templateCta: {
    eyebrow: "কাস্টম স্টোরফ্রন্ট ডিজাইন",
    title: "আপনার ব্র্যান্ড একটি template-এর চেয়েও বেশি কিছু পাওয়ার যোগ্য।",
    subtitle: "আপনার ভাবনাটা আমাদের জানান। আপনার পণ্য, কাস্টমার এবং কাজের ধরন অনুযায়ী storefront সাজাতে আমাদের টিম সাহায্য করবে।",
    action: "ডিজাইন টিমের সাথে কথা বলুন",
  },
  referral: {
    eyebrow: "একসঙ্গে এগিয়ে চলুন",
    title: "সঠিক মানুষকে e-Nex-এর সঙ্গে যুক্ত করুন।",
    subtitle: "বন্ধু, পার্টনার বা অনলাইন স্টোর শুরু করতে চান এমন ব্যবসার মালিকদের আপনার referral link দিন। তারা আপনার link দিয়ে যুক্ত হলে account থেকেই referral ও reward-এর অগ্রগতি দেখতে পারবেন।",
    copyAction: "রেফার করা শুরু করুন",
    steps: [
      { title: "লিংক শেয়ার করুন", description: "যিনি অনলাইন স্টোর শুরু করতে চান, তাকে আপনার লিংক পাঠান।" },
      { title: "তিনি শুরু করুন", description: "তার signup আপনার referral-এর সঙ্গে যুক্ত থাকবে।" },
      { title: "অগ্রগতি দেখুন", description: "ড্যাশবোর্ড থেকেই referral activity ও reward দেখুন।" },
    ],
    note: "অন্য একটি ব্যবসাকে শুরু করতে সাহায্য করার পাশাপাশি আপনার network বাড়ানোর সহজ উপায়।",
    chartTitle: "রেফারেল ওভারভিউ",
    chartValue: "+২৮%",
    chartCaption: "এই মাসে active referral বেড়েছে",
  },
  cta: {
    eyebrow: "আপনার ব্যবসাকে আরও উচ্চতায় নিন",
    title: "e-Nex দিয়ে আপনার ব্যবসা তৈরি করুন, বড় করুন আর ম্যানেজ করুন।",
    subtitle: "আপনার ব্যবসার সাথে তাল মিলিয়ে এমন একটি storefront তৈরি করুন, যা দেখতে সুন্দর, দ্রুত কাজ করে এবং সহজে বড় করা যায়।",
    cta: "শুরু করুন",
  },
  templates: {
    eyebrow: "টেমপ্লেট",
    title: "ব্যাকঅফিস থেকে লাইভ ই-কমার্স টেমপ্লেট",
    subtitle: "বর্তমানে ব্যাকঅফিসে প্রকাশিত টেমপ্লেটগুলো দেখুন। কোনোটি না থাকলে এই সেকশনটি প্লেসহোল্ডার না দেখিয়ে ফাঁকা থাকবে।",
    browseStore: "স্টোর দেখুন",
    noTemplates: "কোনো টেমপ্লেট পাওয়া যায়নি",
    noTemplatesDescription: "ব্যাকঅফিস থেকে ই-কমার্স টেমপ্লেট প্রকাশ করুন, সেগুলো স্বয়ংক্রিয়ভাবে এখানে দেখাবে।",
    templateLabel: "টেমপ্লেট",
    previewLabel: "প্রিভিউ",
    previewComingSoon: "প্রিভিউ শীঘ্রই আসছে",
    categoryLabel: "ক্যাটেগরি",
    exploreNow: "আরও দেখুন",
    pages: "পৃষ্ঠা",
    sections: "সেকশন",
    actions: "অ্যাকশন",
    pricePrefix: "BDT",
    allThemes: "সব থিম",
    noThemeFound: "কোনো থিম পাওয়া যায়নি।",
    redirecting: "রিডাইরেক্ট করা হচ্ছে...",
    chooseTemplate: "এই টেমপ্লেটটি বেছে নিন",
    plan: "প্ল্যান",
    free: "ফ্রি",
    searchLabel: "থিম খোঁজা",
    filterLabel: "থিম ফিল্টার করুন",
    themesSuffix: "থিম",
    backToThemes: "থিমে ফিরে যান",
    previewLoading: "টেমপ্লেট প্রিভিউ লোড হচ্ছে",
    previewNotSelected: "টেমপ্লেট প্রিভিউ নির্বাচন করা হয়নি",
    previewNotFound: "টেমপ্লেট প্রিভিউ পাওয়া যায়নি",
    buyTemplate: "এই টেমপ্লেট কিনুন",
    templatePrice: "টেমপ্লেটের মূল্য",
    planPrice: "প্ল্যানের মূল্য",
    total: "মোট",
    processing: "প্রসেস করা হচ্ছে...",
    continuePayment: "পেমেন্টে এগিয়ে যান",
    noExtraFields: "অতিরিক্ত কোনো তথ্য প্রয়োজন নেই।",
    manual: "ম্যানুয়াল",
    auto: "অটো",
  },
  faq: {
    "title": "সচরাচর জিজ্ঞাসা",
    "subtitle": "Easycom দিয়ে স্টোর শুরু ও পরিচালনা নিয়ে আপনার প্রশ্নের উত্তর।",
    "items": [
      {
        "question": "Easycom কী?",
        "answer": "Easycom একটি ই-কমার্স SaaS প্ল্যাটফর্ম। আপনার স্টোরফ্রন্ট, পণ্য, অর্ডার, পেমেন্ট, ইনভেন্টরি ও ব্যবসার রিপোর্ট এক ড্যাশবোর্ডে ম্যানেজ করতে পারবেন।"
      },
      {
        "question": "স্টোর তৈরি করতে কি কোডিং জানতে হবে?",
        "answer": "না। রেডি-মেড টেমপ্লেট বেছে নিন অথবা ভিজ্যুয়াল হোমপেজ বিল্ডার ব্যবহার করুন। এরপর পণ্য যোগ করে স্টোরের সেটিংস ঠিক করুন।"
      },
      {
        "question": "কোন সাবস্ক্রিপশন প্ল্যান বেছে নেব?",
        "answer": "প্রাইসিং পেজে প্ল্যানগুলো তুলনা করে আপনার ব্যবসার জন্য উপযুক্তটি বেছে নিন। ফিচার, ব্যবহারকারীর সংখ্যা এবং ইনভেন্টরি ও ওয়্যারহাউসের সীমা প্ল্যান অনুযায়ী আলাদা।"
      },
      {
        "question": "নিজের ডোমেইন ব্যবহার করতে পারব?",
        "answer": "হ্যাঁ। স্টোর সেটআপের সময় একটি স্টোরফ্রন্ট ঠিকানা বেছে নিতে বা নিজের ডোমেইন সংযুক্ত করতে পারবেন। কাস্টম ডোমেইনের সুবিধা আপনার প্ল্যানের ওপর নির্ভর করে।"
      },
      {
        "question": "অর্ডার ও পেমেন্ট কীভাবে ম্যানেজ করব?",
        "answer": "ড্যাশবোর্ড থেকে অর্ডার ও পেমেন্টের অবস্থা দেখুন, ইনভয়েস তৈরি করুন এবং রিটার্ন বা এক্সচেঞ্জ ম্যানেজ করুন। কাস্টমার পাবলিক ট্র্যাকিং পেজ থেকেও অর্ডারের অবস্থা দেখতে পারবেন।"
      },
      {
        "question": "একাধিক ওয়্যারহাউসের স্টক ম্যানেজ করা যাবে?",
        "answer": "হ্যাঁ। এক ড্যাশবোর্ড থেকে পণ্য গুছিয়ে রাখুন এবং বিভিন্ন ওয়্যারহাউসের ইনভেন্টরি দেখুন। ওয়্যারহাউস ও ইনভেন্টরি আইটেমের সীমা আপনার প্ল্যান অনুযায়ী নির্ধারিত।"
      },
      {
        "question": "কুরিয়ার ও ডেলিভারি চার্জ ম্যানেজ করা যাবে?",
        "answer": "সমর্থিত কুরিয়ার যুক্ত করে ডেলিভারি বুক করতে পারবেন। ড্যাশবোর্ড থেকেই এলাকাভিত্তিক শিপিং ও COD চার্জ নির্ধারণ করতে পারবেন।"
      },
      {
        "question": "সেলস রিপোর্ট পাওয়া যাবে?",
        "answer": "হ্যাঁ। সেলস রিপোর্ট থেকে ব্যবসার অবস্থা বুঝতে পারবেন। যেসব প্ল্যানে AI রিপোর্ট ও অ্যাসিস্ট্যান্ট অন্তর্ভুক্ত, সেসব প্ল্যানে এই সুবিধাগুলোও পাবেন।"
      },
      {
        "question": "স্টোর নিয়ে সাহায্য কীভাবে পাব?",
        "answer": "নিচের যোগাযোগ বাটন দিয়ে আমাদের সাপোর্ট টিমকে কল করুন বা WhatsApp-এ মেসেজ দিন। স্টোর সেটআপ ও প্ল্যাটফর্ম ব্যবহারে আমরা আপনাকে গাইড করব।"
      }
    ]
  },
  pricing: {
    title: "আপনার ই-কমার্স ব্যবসার সঙ্গে বড় হওয়া প্ল্যান",
    subtitle: "আপনার যাত্রার যেকোনো পর্যায়ে থাকুন না কেন, স্টোর চালু করা, অপারেশন ম্যানেজ করা এবং আত্মবিশ্বাসের সঙ্গে ব্যবসা বড় করার জন্য উপযুক্ত প্ল্যান বেছে নিন।",
    monthly: "মাসিক",
    yearly: "বার্ষিক",
    livePlans: "লাইভ প্ল্যান",
    freePlans: "ফ্রি প্ল্যান",
    topPaidPlan: "সর্বোচ্চ পেইড প্ল্যান",
    noActivePlans: "কোনো সক্রিয় প্ল্যান পাওয়া যায়নি",
    noActivePlansDescription: "ব্যাকঅফিস থেকে প্ল্যান সক্রিয় করুন, সেগুলো স্বয়ংক্রিয়ভাবে এখানে দেখাবে।",
    plans: [],
  },
  featuresPage: {
    title: "আধুনিক ই-কমার্সের জন্য শক্তিশালী ফিচার",
    subtitle: "আপনার অনলাইন ব্যবসা তৈরি, ম্যানেজ, অটোমেট ও গ্রো করার জন্য যা যা দরকার সবই - একটি শক্তিশালী ই-কমার্স প্ল্যাটফর্মে।",
    cards: [
      { title: "ব্যক্তিগত ই-কমার্স ডাইনামিক সাইট", description: "টেমপ্লেট ও ভিজ্যুয়াল বিল্ডার দিয়ে নিজের ব্র্যান্ডের স্টোর তৈরি করুন, ভাষা ও কারেন্সি সেট করুন।" },
      { title: "অর্ডার ট্র্যাকিং + পাবলিক ট্র্যাকিং পেজ", description: "পাবলিক ট্র্যাকিং পেজে অর্ডারের অবস্থা দেখিয়ে কাস্টমারকে আপডেট রাখুন।" },
      { title: "অনলাইন অর্ডার ও পেমেন্ট ম্যানেজমেন্ট", description: "এক জায়গা থেকে অর্ডার, পেমেন্ট, রিটার্ন ও এক্সচেঞ্জ ম্যানেজ করুন।" },
      { title: "ইনভেন্টরি ও স্টক ম্যানেজমেন্ট", description: "পণ্যের স্টক গুছিয়ে রাখুন এবং অর্ডারের সঙ্গে স্টকের অবস্থা দেখুন।" },
      { title: "মাল্টি-ওয়্যারহাউস ম্যানেজমেন্ট", description: "এক ড্যাশবোর্ড থেকে একাধিক ওয়্যারহাউসের ইনভেন্টরি ম্যানেজ করুন।" },
      { title: "ইনভয়েস ও ডেলিভারি ম্যানেজমেন্ট", description: "ইনভয়েস তৈরি করুন, কুরিয়ার যুক্ত করুন এবং শিপিং ও COD চার্জ ম্যানেজ করুন।" },
      { title: "কাস্টমার ম্যানেজমেন্ট", description: "কাস্টমারের তথ্য ও অর্ডার হিস্ট্রি একসঙ্গে রেখে সহজে সেবা দিন।" },
      { title: "সেলস অ্যানালিটিক্স ম্যানেজমেন্ট", description: "সেলস রিপোর্ট থেকে ব্যবসার অবস্থা বুঝুন এবং পরের সিদ্ধান্ত নিন।" },
      { title: "ভেন্ডর / সাপ্লায়ার ম্যানেজমেন্ট", description: "সাপ্লায়ারের তথ্য গুছিয়ে রাখুন এবং এক জায়গা থেকে ক্রয় পরিচালনা করুন।" },
    ],
  },
  domain: {
    heroTitle: "আপনার স্টোরফ্রন্ট ডোমেইন সেটআপ করুন",
    heroSubtitle: "ডোমেইন সংযুক্ত করুন, DNS কনফিগার করুন এবং আত্মবিশ্বাসের সঙ্গে আপনার স্টোরফ্রন্ট চালু করুন।",
    setupTitle: "ডোমেইন সেটআপ",
    setupSubtitle: "আপনার ডোমেইন যোগ করুন এবং DNS নির্দেশনা অনুসরণ করে ল্যান্ডিং স্টোরফ্রন্টের সাথে যুক্ত করুন।",
    supportTitle: "সাহায্য লাগবে?",
    supportSubtitle: "ডোমেইন সেটআপ, SSL এবং DNS সমস্যা সমাধানে আমাদের সাপোর্ট টিম সাহায্য করতে পারে।",
  },
  store: {
    title: "সঠিক ই-কমার্স টেমপ্লেট বেছে নিন",
    subtitle: "একটি ক্যাটাগরি সার্চ করুন, মিলে যাওয়া টেমপ্লেট প্রিভিউ করুন, আর আপনার ব্যবসার জন্য উপযুক্ত স্টোরফ্রন্ট বেছে নিন।",
    cta: "লাইভ স্টোরফ্রন্ট প্রিভিউ খুলুন",
    searchPlaceholder: "ব্যবসার ক্যাটাগরি খুঁজুন",
    previewLabel: "প্রিভিউ",
    livePreview: "লাইভ স্টোরফ্রন্ট প্রিভিউ খুলুন",
    noTemplates: "কোনো ই-কমার্স টেমপ্লেট নেই",
    noTemplatesDescription: "API থেকে লাইভ ই-কমার্স টেমপ্লেট ডেটা দেখা হচ্ছে...",
    useTheme: "এই থিমটি ব্যবহার করুন",
    selecting: "আপনার স্টোর প্রস্তুত করা হচ্ছে...",
  },
  auth: {
    signIn: "সাইন ইন",
    register: "শুরু করুন",
    logout: "লগ আউট",
    emailOrPhone: "ইমেইল বা ফোন",
    password: "পাসওয়ার্ড",
    confirmPassword: "পাসওয়ার্ড নিশ্চিত করুন",
    phone: "ফোন",
    rememberMe: "মনে রাখুন",
    forgotPassword: "পাসওয়ার্ড ভুলে গেছেন?",
  },
  footer: {
    resources: "রিসোর্স",
    features: "ফিচার",
    solutions: "সমাধান",
    company: "কোম্পানি",
    legal: ["গোপনীয়তা", "শর্তাবলী", "DPA"],
    resourcesLinks: ["হেল্প সেন্টার", "ডকুমেন্টেশন", "শুরু করার গাইড", "ফিচার গাইড", "FAQ", "ব্লগ", "কাস্টমার স্টোরি", "সাপোর্ট"],
    featuresLinks: ["AI অ্যাসিস্ট্যান্ট", "AI রিপোর্ট", "স্টোর বিল্ডার", "POS", "অর্ডার ম্যানেজমেন্ট", "ইনভেন্টরি ম্যানেজমেন্ট", "মাল্টি-ওয়্যারহাউস"],
    solutionsLinks: ["ছোট ব্যবসার জন্য", "বড় হতে থাকা ব্র্যান্ডের জন্য", "রিটেইলারের জন্য", "মাল্টি-ওয়্যারহাউস ব্যবসার জন্য", "D2C ব্র্যান্ডের জন্য", "এজেন্সি ও রিসেলারদের জন্য"],
    companyLinks: ["আমাদের সম্পর্কে", "প্রাইসিং", "থিম", "পার্টনার হন", "ক্যারিয়ার"],
  },
};

export function getLandingCopy(language: LandingLanguage) {
  return language === "bn" ? BN : EN;
}
