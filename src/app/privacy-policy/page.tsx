import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/marketing/LegalPageLayout";
import { privacyPageData } from "@/data/legal-content";

export const metadata: Metadata = {
  title: "Privacy Policy | GotYourSocials",
  description:
    "Learn how GotYourSocials protects workspace contact lists, Meta OAuth tokens, email hygiene logs, and customer privacy.",
};

export default function PrivacyPolicyPage() {
  return <LegalPageLayout data={privacyPageData} />;
}
