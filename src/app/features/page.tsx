import type { Metadata } from "next";
import { FeaturesPageClient } from "@/components/marketing/FeaturesPageClient";

export const metadata: Metadata = {
  title: "Features | GotYourSocials — One Platform for Modern Marketing",
  description:
    "Explore GotYourSocials features for email verification, email marketing, WhatsApp Cloud API campaigns, Facebook & Instagram publishing, lead enrichment, AI agents, and analytics.",
};

export default function FeaturesPage() {
  return <FeaturesPageClient />;
}
