import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/marketing/LegalPageLayout";
import { securityPageData } from "@/data/legal-content";

export const metadata: Metadata = {
  title: "Security Policy | GotYourSocials",
  description:
    "Explore GotYourSocials security architecture including AES-256 token encryption, multi-tenant workspace isolation, and SPF/DKIM/DMARC safeguards.",
};

export default function SecurityPolicyPage() {
  return <LegalPageLayout data={securityPageData} />;
}
