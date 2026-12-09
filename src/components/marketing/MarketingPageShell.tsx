import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ScrollProgress } from "@/components/ui/ScrollProgress";
import { FinalCTA } from "@/components/home/FinalCTA";

interface MarketingPageShellProps {
  children: React.ReactNode;
  showFinalCta?: boolean;
}

export function MarketingPageShell({
  children,
  showFinalCta = true,
}: MarketingPageShellProps) {
  return (
    <div className="relative min-h-screen bg-white text-[#061124] selection:bg-slate-200 selection:text-black flex flex-col">
      <ScrollProgress />
      <Navbar />
      <main className="flex-1">{children}</main>
      {showFinalCta && <FinalCTA />}
      <Footer />
    </div>
  );
}
