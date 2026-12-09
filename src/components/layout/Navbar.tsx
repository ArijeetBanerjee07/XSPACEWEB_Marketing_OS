"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItems } from "@/data/site-content";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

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
      <nav
        className={cn(
          "pointer-events-auto w-full max-w-7xl flex items-center justify-between px-4 sm:px-6 py-2.5 sm:py-3 rounded-2xl transition-all duration-300",
          scrolled
            ? "bg-white/95 border border-slate-200/90 backdrop-blur-xl shadow-[0_12px_32px_-8px_rgba(6,17,36,0.14)]"
            : "bg-white/90 border border-slate-200/70 backdrop-blur-lg shadow-[0_8px_24px_-8px_rgba(6,17,36,0.08)]"
        )}
      >
        {/* Transparent Brand Logo */}
        <Link href="/" className="flex items-center shrink-0">
          <img
            src="/brand/logo-primary.png"
            alt="GotYourSocials"
            className="h-7 sm:h-8 w-auto object-contain"
          />
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-1 bg-slate-100/80 px-2 py-1 rounded-full border border-slate-200/70">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  "px-3.5 py-1.5 text-xs font-semibold rounded-full transition-colors duration-150",
                  isActive
                    ? "bg-white text-[#061124] shadow-2xs"
                    : "text-slate-600 hover:text-[#061124] hover:bg-white"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* Action Buttons & Mobile Menu Toggle */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/login"
            className="hidden sm:inline-flex items-center px-3.5 py-2 rounded-full text-xs font-semibold text-[#061124] hover:bg-slate-100 transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-full text-xs font-semibold bg-[#061124] text-white hover:bg-[#0D1E3B] transition-all duration-200 shadow-sm group"
          >
            <span>Get Started</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#FB923C] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>

          {/* Mobile Hamburger Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-full text-slate-700 hover:text-[#061124] hover:bg-slate-100 transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="pointer-events-auto fixed inset-x-4 top-20 p-5 rounded-2xl bg-white border border-slate-200 shadow-xl flex flex-col gap-3 md:hidden z-50">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "px-4 py-2.5 text-sm font-semibold rounded-xl transition-colors flex items-center justify-between",
                    isActive
                      ? "bg-slate-100 text-[#061124]"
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
              className="w-full flex items-center justify-center gap-2 py-3 rounded-full text-sm font-semibold bg-[#061124] hover:bg-[#0D1E3B] text-white shadow-sm transition-colors"
            >
              <span>Get Started</span>
              <ArrowUpRight className="w-4 h-4 text-[#FB923C]" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
