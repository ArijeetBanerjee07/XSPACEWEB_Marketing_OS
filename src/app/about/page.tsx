import type { Metadata } from "next";
import { AboutPageClient } from "@/components/marketing/AboutPageClient";

export const metadata: Metadata = {
  title: "About Us | GotYourSocials — Our Mission and Vision",
  description:
    "Discover the mission behind GotYourSocials and how we unify email verification, WhatsApp Cloud API, Meta social publishing, and analytics in one calm workspace.",
};

export default function AboutPage() {
  return <AboutPageClient />;
}
