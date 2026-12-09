import type { Metadata } from "next";
import { Inter, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://gotyoursocials.com"),
  title: "GotYourSocials | Marketing Without Multitasking",
  description:
    "GotYourSocials unifies WhatsApp Cloud API, Meta Social Publishing, Email Verification & Campaigns, Enrichment, and Cross-Channel Analytics in one calm workspace.",
  keywords: [
    "GotYourSocials",
    "Marketing Without Multitasking",
    "WhatsApp Cloud API",
    "Social Media Publishing",
    "Email Verification",
    "Email Marketing",
    "CRM Enrichment",
    "Marketing Analytics",
  ],
  authors: [{ name: "GotYourSocials" }],
  icons: {
    icon: [
      { url: "/brand/favicon-preview.png?v=3", type: "image/png" },
      { url: "/icon.png?v=3", sizes: "256x256", type: "image/png" },
    ],
    shortcut: "/favicon.ico?v=3",
    apple: "/apple-icon.png?v=3",
  },
  openGraph: {
    title: "GotYourSocials — Marketing Without Multitasking",
    description:
      "Run WhatsApp Cloud API broadcasts, Facebook & Instagram publishing, email verification, enrichment, and analytics from one workspace.",
    url: "https://gotyoursocials.com",
    siteName: "GotYourSocials",
    images: [
      {
        url: "/brand/logo-tagline.png",
        width: 873,
        height: 173,
        alt: "GotYourSocials — Marketing Without Multitasking",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "GotYourSocials — Marketing Without Multitasking",
    description:
      "Unify WhatsApp Cloud API, Meta Social Publishing, Email Marketing, and Analytics from one workspace.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${geistSans.variable} ${geistMono.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-[#ffffff] text-[#061124] font-sans selection:bg-[#061124] selection:text-white">
        {children}
      </body>
    </html>
  );
}
