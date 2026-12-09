import type { Metadata } from "next";
import { PricingPageClient } from "@/components/marketing/PricingPageClient";

export const metadata: Metadata = {
  title: "Pricing | GotYourSocials — Flexible Plans for Every Stage of Growth",
  description:
    "Explore transparent GotYourSocials pricing plans for Email Verification, Email Campaigns, WhatsApp Cloud API, Meta Social Publishing, and Analytics.",
};

export default function PricingPage() {
  return <PricingPageClient />;
}
