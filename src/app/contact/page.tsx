import type { Metadata } from "next";
import { ContactPageClient } from "@/components/marketing/ContactPageClient";

export const metadata: Metadata = {
  title: "Contact Us | GotYourSocials — Sales, Support & Guided Setup",
  description:
    "Contact GotYourSocials for product demos, Meta WhatsApp Cloud API onboarding, Resend DNS configuration, agency workspaces, or partnership inquiries.",
};

export default function ContactPage() {
  return <ContactPageClient />;
}
