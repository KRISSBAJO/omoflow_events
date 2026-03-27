"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { MapPin, Search, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import type { EventCategory } from "@/types/landing";

type HeroSectionProps = {
  city: string;
  query: string;
  activeCategory: EventCategory | "all";
  onCityChange: (city: string) => void;
  onQueryChange: (query: string) => void;
  onCategoryChange: (category: EventCategory | "all") => void;
};

const categoryPills: Array<{ label: string; value: EventCategory | "all" }> = [
  { label: "All Events", value: "all" },
  { label: "Sports", value: "sports" },
  { label: "Concerts", value: "concerts" },
  { label: "Festivals", value: "festivals" },
  { label: "Comedy", value: "comedy" },
];

const stats = [
  { number: "124k+", label: "Events listed" },
  { number: "2.4M", label: "Fans served" },
  { number: "98.7%", label: "Satisfaction" },
];

export function HeroSection({
  city,
  query,
  activeCategory,
  onCityChange,
  onQueryChange,
  onCategoryChange,
}: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden bg-white pb-16 pt-10 md:pb-20 md:pt-14">
      <div className="mx-auto max-w-7xl px-6 md:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
            >
              <p className="mb-5 text-sm font-semibold uppercase tracking-[0.16em] text-[#6D28FF]">
                OmoFlow Events
              </p>

              <h1 className="max-w-[12ch] text-[2.8rem] font-semibold leading-[0.96] tracking-[-0.055em] text-slate-950 md:text-[4rem] lg:text-[4.8rem]">
                Discover premium tickets without the noise.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 md:text-lg">
                A cleaner way to explore sports, concerts, festivals, and live
                experiences with faster discovery and a more trusted path to checkout.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: "easeOut" }}
              className="mt-8"
            >
              <div className="rounded-[28px] border border-slate-200 bg-white p-2 shadow-[0_12px_34px_rgba(15,23,42,0.06)]">
                <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-3 rounded-[22px] px-4 py-4">
                    <Search className="h-5 w-5 shrink-0 text-slate-400" />
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => onQueryChange(e.target.value)}
                      placeholder="Search events, artists, teams, or venues"
                      className="w-full bg-transparent text-[15px] font-medium text-slate-900 outline-none placeholder:text-slate-400"
                    />
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <div className="flex items-center gap-3 rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-700">
                      <MapPin className="h-4.5 w-4.5 text-[#6D28FF]" />
                      <select
                        value={city}
                        onChange={(e) => onCityChange(e.target.value)}
                        className="bg-transparent pr-5 text-sm font-medium outline-none"
                      >
                        <option>Nashville, TN</option>
                        <option>Atlanta, GA</option>
                        <option>Houston, TX</option>
                        <option>Dallas, TX</option>
                      </select>
                    </div>

                    <button
                      type="button"
                      className="inline-flex h-[52px] items-center justify-center rounded-[20px] bg-[#6D28FF] px-6 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(109,40,255,0.22)] transition hover:bg-[#5B21D9]"
                    >
                      Search
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.14, ease: "easeOut" }}
              className="mt-6 flex flex-wrap gap-2.5"
            >
              {categoryPills.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => onCategoryChange(item.value)}
                  className={cn(
                    "rounded-full border px-4 py-2.5 text-sm font-medium transition",
                    activeCategory === item.value
                      ? "border-[#6D28FF] bg-[#F4EEFF] text-[#6D28FF]"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-950"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
              className="mt-10 grid max-w-xl grid-cols-3 gap-6 border-t border-slate-100 pt-6"
            >
              {stats.map((stat) => (
                <div key={stat.label}>
                  <p className="text-2xl font-semibold tracking-[-0.04em] text-slate-950 md:text-3xl">
                    {stat.number}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">{stat.label}</p>
                </div>
              ))}
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, delay: 0.12, ease: "easeOut" }}
            className="relative"
          >
            <div className="overflow-hidden rounded-[32px] border border-slate-200 bg-slate-100 shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
              <div className="relative aspect-[4/4.4] md:aspect-[4/4.1]">
                <Image
                  src="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1400&q=85"
                  alt="Live crowd at premium event"
                  fill
                  priority
                  className="object-cover"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/58 via-slate-950/10 to-transparent" />

                <div className="absolute left-5 top-5 rounded-[20px] bg-white/92 px-4 py-3 shadow-sm backdrop-blur">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="mt-0.5 h-5 w-5 text-emerald-500" />
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                        Trusted checkout
                      </p>
                      <p className="mt-1 text-sm font-medium text-slate-900">
                        Verified tickets. Smoother buying.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="absolute inset-x-0 bottom-0 p-6 md:p-7">
                  <div className="rounded-[24px] bg-white/12 p-5 backdrop-blur-md">
                    <div className="flex items-center gap-2 text-sm text-white/82">
                      <MapPin className="h-4 w-4" />
                      <span>{city} • Live this week</span>
                    </div>

                    <p className="mt-2 max-w-[14ch] text-2xl font-semibold tracking-[-0.04em] text-white md:text-3xl">
                      Curated experiences built for better discovery.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}