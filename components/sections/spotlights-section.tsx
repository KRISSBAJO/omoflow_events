"use client";

import { ArrowRight } from "lucide-react";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { SectionHeading } from "@/components/ui/section-heading";
import type { CategorySpotlight } from "@/types/landing";

type SpotlightsSectionProps = {
  items: CategorySpotlight[];
  favorites: string[];
  onFavorite: (id: string) => void;
};

const BRAND = {
  primary: "#6D28FF",
  primaryDark: "#5B21D9",
  primarySoft: "#F4EEFF",
  borderSoft: "#E9DFFF",
};

export function SpotlightsSection({
  items,
  favorites,
  onFavorite,
}: SpotlightsSectionProps) {
  return (
    <section className="section-container py-14 md:py-20">
      <SectionHeading
        kicker="Categories"
        title="Explore every kind of live experience"
        description="Discover sports, concerts, festivals, and comedy through a cleaner category system designed for faster browsing and a more premium viewing experience."
      />

      <div className="mt-10 grid gap-6 xl:grid-cols-3">
        {items.map((item) => (
          <SpotlightCard
            key={item.id}
            item={item}
            favorite={favorites.includes(item.id)}
            onFavorite={onFavorite}
          />
        ))}
      </div>

      <div className="mt-12 overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_12px_32px_rgba(15,23,42,0.04)]">
        <div className="flex flex-col gap-6 px-6 py-7 md:px-8 md:py-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p
              className="text-xs font-semibold uppercase tracking-[0.18em]"
              style={{ color: BRAND.primary }}
            >
              Curated browsing
            </p>

            <h3 className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-slate-950 md:text-3xl">
              Stronger category flow with a cleaner premium feel.
            </h3>

            <p className="mt-3 text-sm leading-7 text-slate-600 md:text-base">
              Organize live experiences with clearer category presentation,
              better scanning, and a more refined discovery path across the
              platform.
            </p>
          </div>

          <div className="flex shrink-0">
            <button
              type="button"
              className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white transition"
              style={{
                backgroundColor: BRAND.primary,
                boxShadow: "0 12px 26px rgba(109,40,255,0.20)",
              }}
            >
              Explore categories
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          className="h-px w-full"
          style={{ backgroundColor: BRAND.borderSoft }}
        />

        <div className="grid gap-4 px-6 py-5 md:px-8 md:grid-cols-3">
          <div>
            <p className="text-sm font-semibold text-slate-950">
              Cleaner category structure
            </p>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Make different event types easier to browse and compare.
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-950">
              Better discovery rhythm
            </p>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Guide users from interest to exploration with less friction.
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-950">
              Premium visual consistency
            </p>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Keep the browsing experience polished across all category views.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}