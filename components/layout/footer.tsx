"use client";

import Image from "next/image";
import {
  ArrowRight,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  Twitter,
  Youtube,
} from "lucide-react";

const productLinks = [
  "Browse Events",
  "Categories",
  "Trending Now",
  "Premium Experiences",
  "City Discovery",
];

const companyLinks = [
  "About OmoShow",
  "For Organizers",
  "Partnerships",
  "Press & Media",
  "Careers",
];

const supportLinks = [
  "Help Center",
  "Buyer Protection",
  "Terms of Service",
  "Privacy Policy",
  "Accessibility",
];

const socials = [Instagram, Twitter, Youtube, Facebook, Mail];

const BRAND = {
  primary: "#6D28FF",
  primaryDark: "#5B21D9",
  primarySoft: "#F4EEFF",
  borderSoft: "#E9DFFF",
};

export function Footer() {
  return (
    <footer className="relative mt-14 border-t border-slate-200 bg-white">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#6D28FF]/40 to-transparent" />

      <div className="section-container py-14 md:py-16">
        <div className="grid gap-10 xl:grid-cols-[1.15fr_0.75fr_0.75fr_0.95fr]">
          {/* Brand / intro */}
          <div className="max-w-md">
            <div className="flex items-center gap-3">
              <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl border border-[rgba(109,40,255,0.14)] bg-[linear-gradient(180deg,#F8F4FF_0%,#F1E9FF_100%)] shadow-[0_8px_22px_rgba(109,40,255,0.10)]">
                <Image
                  src="/images/omo.png"
                  alt="OmoShow Events"
                  width={24}
                  height={24}
                  className="h-6 w-6 object-contain"
                />
              </div>

              <div className="flex flex-col leading-none">
                <span className="text-[1.05rem] font-semibold tracking-[-0.03em] text-slate-950 md:text-[1.1rem]">
                  Omo<span style={{ color: BRAND.primary }}>Show</span>
                </span>
                <span className="mt-1 text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-slate-400">
                  Events
                </span>
              </div>
            </div>

            <p className="mt-6 max-w-sm text-sm leading-7 text-slate-600">
              A modern event discovery platform built for cleaner browsing,
              stronger trust, and a more premium path from search to checkout.
            </p>

            <div className="mt-5 flex items-center gap-2 text-sm text-slate-500">
              <MapPin className="h-4 w-4" style={{ color: BRAND.primary }} />
              <span>Nashville, Tennessee</span>
            </div>

            <div className="mt-6 flex items-center gap-3">
              {socials.map((Icon, index) => (
                <button
                  key={index}
                  type="button"
                  aria-label="Social link"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-[0_6px_18px_rgba(15,23,42,0.04)] transition hover:text-white"
                  style={{
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = BRAND.primary;
                    e.currentTarget.style.borderColor = BRAND.primary;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "white";
                    e.currentTarget.style.borderColor = "#e2e8f0";
                  }}
                >
                  <Icon className="h-4.5 w-4.5" />
                </button>
              ))}
            </div>
          </div>

          {/* Product */}
          <div>
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.16em] text-slate-400">
              Product
            </p>
            <div className="space-y-3">
              {productLinks.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="block text-sm text-slate-600 transition hover:text-slate-950"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* Company */}
          <div>
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.16em] text-slate-400">
              Company
            </p>
            <div className="space-y-3">
              {companyLinks.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="block text-sm text-slate-600 transition hover:text-slate-950"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* CTA panel */}
          <div>
            <div className="overflow-hidden rounded-[26px] border border-slate-200 bg-slate-50">
              <div className="px-5 py-5">
                <p
                  className="text-xs font-semibold uppercase tracking-[0.16em]"
                  style={{ color: BRAND.primary }}
                >
                  Discover more
                </p>

                <h3 className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-slate-950">
                  Explore premium events with more clarity.
                </h3>

               

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white"
                    style={{
                      backgroundColor: BRAND.primary,
                      boxShadow: "0 12px 26px rgba(109,40,255,0.20)",
                    }}
                  >
                    Browse events
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    className="inline-flex items-center gap-2 rounded-full border bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:text-slate-950"
                    style={{ borderColor: BRAND.borderSoft }}
                  >
                    Contact support
                  </button>
                </div>
              </div>

              
            </div>
          </div>
        </div>

        {/* bottom bar */}
        <div className="mt-12 flex flex-col gap-4 border-t border-slate-200 pt-6 text-sm text-slate-500 md:flex-row md:items-center md:justify-between">
          <p>© 2026 OmoShow Events. All rights reserved.</p>

          <div className="flex flex-wrap items-center gap-4 md:gap-6">
            {supportLinks.map((item) => (
              <button
                key={item}
                type="button"
                className="transition hover:text-slate-900"
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}