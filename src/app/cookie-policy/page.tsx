import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/marketing/LegalPageLayout";
import { cookiePageData } from "@/data/legal-content";

export const metadata: Metadata = {
  title: "Cookie Policy | GotYourSocials",
  description:
    "Details on the essential session cookies and browser storage used by GotYourSocials to keep workspaces secure and responsive.",
};

export default function CookiePolicyPage() {
  return <LegalPageLayout data={cookiePageData} />;
}
