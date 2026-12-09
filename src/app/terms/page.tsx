import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/marketing/LegalPageLayout";
import { termsPageData } from "@/data/legal-content";

export const metadata: Metadata = {
  title: "Terms & Conditions | GotYourSocials",
  description:
    "Review GotYourSocials Terms & Conditions covering workspace eligibility, acceptable messaging rules, Meta/Resend integrations, and billing.",
};

export default function TermsPage() {
  return <LegalPageLayout data={termsPageData} />;
}
