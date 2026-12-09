"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Send, CheckCircle2 } from "lucide-react";

export function Footer() {
  return (
    <footer className="relative bg-slate-50 border-t border-slate-200 pt-20 pb-12 overflow-hidden text-left">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-px bg-gradient-to-r from-transparent via-[#EC4899]/30 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10">
        {/* Newsletter Card */}
        <div className="p-8 sm:p-10 rounded-3xl bg-white border border-slate-200/90 shadow-xs mb-16 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-md">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#DB2777] block mb-1">
              Product Updates
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-[#061124] mb-2">
              Stay Ahead Without Extra Noise.
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Practical WhatsApp, email deliverability, and social publishing playbooks sent straight to your inbox.
            </p>
          </div>

          <div className="w-full lg:max-w-md">
            <form onSubmit={(e) => e.preventDefault()} className="flex items-center gap-2 mb-2">
              <input
                type="email"
                placeholder="Enter your work email"
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-[#061124] text-xs sm:text-sm focus:outline-none focus:border-[#EC4899] transition-colors"
              />
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-[#061124] hover:bg-[#0D1E3B] text-white font-semibold text-xs sm:text-sm transition-colors shrink-0 flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <span>Subscribe</span>
                <Send className="w-3.5 h-3.5 text-[#FB923C]" />
              </button>
            </form>
            <p className="text-[11px] text-slate-500">
              By subscribing, you agree to receive GotYourSocials product updates. Unsubscribe anytime.
            </p>
          </div>
        </div>

        {/* 5-Column Navigation Grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10 lg:gap-12 pb-16 border-b border-slate-200">
          {/* Brand Info using Logo 2 (With Tagline) */}
          <div className="col-span-2">
            <Link href="/" className="inline-block mb-4">
              <img
                src="/brand/logo-tagline.png"
                alt="GotYourSocials — Marketing Without Multitasking"
                loading="lazy"
                decoding="async"
                className="h-11 sm:h-12 w-auto object-contain"
              />
            </Link>
            <p className="text-xs text-slate-600 max-w-sm mb-6 leading-relaxed">
              Manage WhatsApp Cloud API, Facebook &amp; Instagram publishing, email verification, enrichment, and analytics from one unified workspace.
            </p>

            {/* Clean Static System Status (no blinking AI-slop dots) */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs text-slate-700">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span className="font-medium">Workspace &amp; Meta Graph API Operational</span>
            </div>
          </div>

          {/* Product Column */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#061124] mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-600">
              <li><a href="#overview" className="hover:text-[#061124] transition-colors">Workspace Overview</a></li>
              <li><a href="#features" className="hover:text-[#061124] transition-colors">WhatsApp Cloud API</a></li>
              <li><a href="#features" className="hover:text-[#061124] transition-colors">Meta Social Publishing</a></li>
              <li><a href="#deliverability" className="hover:text-[#061124] transition-colors">Email Verification</a></li>
              <li><a href="#features" className="hover:text-[#061124] transition-colors">Email Campaigns</a></li>
              <li><a href="#features" className="hover:text-[#061124] transition-colors">Domain Enrichment</a></li>
              <li><a href="#features" className="hover:text-[#061124] transition-colors">Analytics &amp; Reports</a></li>
            </ul>
          </div>

          {/* Company Column */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#061124] mb-4">
              Company
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-600">
              <li><a href="#overview" className="hover:text-[#061124] transition-colors">About Us</a></li>
              <li><a href="#how-it-works" className="hover:text-[#061124] transition-colors">How It Works</a></li>
              <li><a href="#pricing" className="hover:text-[#061124] transition-colors">Pricing Plans</a></li>
              <li><a href="#faqs" className="hover:text-[#061124] transition-colors">Help Center</a></li>
              <li><a href="#contact" className="hover:text-[#061124] transition-colors">Contact Sales</a></li>
            </ul>
          </div>

          {/* Resources & Legal Column */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#061124] mb-4">
              Resources &amp; Legal
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-600">
              <li><a href="#blog" className="hover:text-[#061124] transition-colors">Growth Blog</a></li>
              <li><a href="#faqs" className="hover:text-[#061124] transition-colors">FAQs</a></li>
              <li>
                <Link href="/login" className="hover:text-[#061124] transition-colors inline-flex items-center gap-1">
                  Dashboard Login <ArrowUpRight className="w-3 h-3 text-slate-400" />
                </Link>
              </li>
              <li><a href="#" className="hover:text-[#061124] transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-[#061124] transition-colors">Terms of Service</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="relative pt-10 pb-6 flex items-center justify-between flex-wrap gap-4 text-xs text-slate-500">
          <p>
            © 2026 GotYourSocials. Marketing Without Multitasking. All rights reserved.
          </p>

          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-[#061124] transition-colors">Privacy</a>
            <a href="#" className="hover:text-[#061124] transition-colors">Terms</a>
            <a href="#" className="hover:text-[#061124] transition-colors">Security</a>
            <a href="#contact" className="hover:text-[#061124] transition-colors">Contact</a>
          </div>
        </div>

        {/* Clean Subtle Watermark */}
        <div className="text-center select-none pointer-events-none mt-2 overflow-hidden">
          <span className="text-[10vw] font-black leading-none tracking-tighter text-[#061124]/[0.035] block uppercase whitespace-nowrap">
            GotYourSocials
          </span>
        </div>
      </div>
    </footer>
  );
}
