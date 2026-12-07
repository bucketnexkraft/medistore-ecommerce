import type { Metadata } from "next";
import DomainSuccessClient from "./DomainSuccessClient";

export const metadata: Metadata = {
  title: "Store domain connected",
  description: "Your storefront domain is ready.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DomainSuccessPage() {
  return <DomainSuccessClient />;
}
