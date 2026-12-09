"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const GROVIA_LINKS = [
  { label: "About", href: "/about" },
  { label: "Features", href: "/features" },
  { label: "Pricing", href: "/pricing" },
];

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex justify-center px-3 sm:px-6 pt-3 sm:pt-4 pointer-events-none">
      {/* Compact Grovia-style Floating Pill */}
      <nav
        className={cn(
          "pointer-events-auto inline-flex items-center justify-between gap-6 sm:gap-9 lg:gap-12 pl-4 sm:pl-5 pr-2 py-2 rounded-full transition-all duration-300",
          scrolled
            ? "bg-white/95 border border-slate-200/90 backdrop-blur-xl shadow-[0_14px_34px_-10px_rgba(6,17,36,0.22)]"
            : "bg-white/95 border border-slate-200/80 backdrop-blur-md shadow-[0_10px_28px_-8px_rgba(6,17,36,0.16)]"
        )}
      >
        {/* Brand Logo */}
        <Link href="/" className="flex items-center shrink-0">
          <img
            src="/brand/logo-primary.png"
            alt="GotYourSocials"
            className="h-6 sm:h-7 w-auto object-contain"
          />
        </Link>

        {/* Clean Centered Links: About, Features, Pricing */}
        <div className="hidden md:flex items-center gap-6 lg:gap-8">
          {GROVIA_LINKS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  "text-xs sm:text-[13px] font-semibold transition-colors duration-150",
                  isActive
                    ? "text-[#B91C54]"
                    : "text-[#061124]/80 hover:text-[#061124]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* Right Get Started Pill with White Circular Arrow Badge */}
        <div className="flex items-center gap-1.5">
          <Link
            href="/signup"
            className="inline-flex items-center gap-2.5 pl-4 sm:pl-5 pr-1.5 py-1.5 rounded-full text-xs sm:text-[13px] font-semibold bg-[#061124] hover:bg-[#0D1E3B] text-white transition-all duration-200 shadow-xs group"
          >
            <span>Get Started</span>
            <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white text-[#061124] flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5">
              <ArrowRight className="w-3.5 h-3.5 stroke-[2.2]" />
            </span>
          </Link>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-full text-slate-700 hover:text-[#061124] hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="pointer-events-auto fixed inset-x-4 top-20 p-5 rounded-3xl bg-white border border-slate-200 shadow-xl flex flex-col gap-3 md:hidden z-50">
          <div className="flex flex-col gap-1">
            {GROVIA_LINKS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "px-4 py-2.5 text-sm font-semibold rounded-2xl transition-colors flex items-center justify-between",
                    isActive
                      ? "bg-[#FDF2F6] text-[#B91C54]"
                      : "text-slate-700 hover:text-[#061124] hover:bg-slate-100"
                  )}
                >
                  <span>{item.label}</span>
                  <span className="text-slate-400 text-xs">→</span>
                </Link>
              );
            })}
          </div>
          <div className="pt-3 border-t border-slate-200 flex flex-col gap-2">
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-center py-2.5 rounded-full text-sm font-semibold border border-slate-300 text-[#061124] hover:bg-slate-50 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-full text-sm font-semibold bg-[#061124] hover:bg-[#0D1E3B] text-white shadow-sm transition-colors"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
