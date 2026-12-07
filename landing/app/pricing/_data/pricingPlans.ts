export const pricingMetrics = [
  {
    title: "Users",
    description: "$ 7.5 per organization/month billed annually",
    type: "users",
  },
  {
    title: "Locations",
    description: "$10 per organization/month billed annually",
    type: "location",
  },
  {
    title: "500 Orders",
    description: "per organization/month billed annually",
    type: "orders",
  },
] as const;

export const pricingPlans = [
  {
    name: "Starter Plan",
    price: "$0",
    billingLabel: "/Month",
    description: "For Individuals. Pause or cancel anytime.",
    ctaLabel: "Start free",
    isPrimary: false,
    features: [
      { label: "Unlimited Product Listings" },
      { label: "Real-time Sales Dashboard" },
      { label: "Inventory Management", highlighted: true },
      { label: "Secure Checkout & SSL Encryption" },
      { label: "Email Marketing Integration" },
      { label: "24/7 Customer Support" },
    ],
  },
  {
    name: "Standard Plan",
    price: "$79",
    billingLabel: "/Month",
    description: "For Individuals. Pause or cancel anytime.",
    ctaLabel: "Get Started",
    isPrimary: true,
    features: [
      { label: "1000 orders / month" },
      { label: "2 users" },
      { label: "2 locations", highlighted: true },
      { label: "Composite items" },
      { label: "Email Marketing Integration" },
      { label: "Multi-store Management" },
      { label: "24/7 Customer Support" },
    ],
  },
  {
    name: "Enterprise Plan",
    price: "$129",
    billingLabel: "/Month",
    description: "For Individuals. Pause or cancel anytime.",
    ctaLabel: "Start free",
    isPrimary: false,
    features: [
      { label: "3000 orders / month" },
      { label: "2 users" },
      { label: "2 locations" },
      { label: "Composite items" },
      { label: "Email Marketing Integration" },
      { label: "Multi-store Management" },
      { label: "24/7 Customer Support" },
    ],
  },
] as const;
