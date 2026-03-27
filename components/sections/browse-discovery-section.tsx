"use client";

import Image from "next/image";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type BrowseCardItem = {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  date?: {
    month: string;
    day: string;
  };
};

export type BrowseRow = {
  id: string;
  title: string;
  variant?: "compact" | "wide";
  items: BrowseCardItem[];
};

type BrowseDiscoverySectionProps = {
  location?: string;
  rows: BrowseRow[];
};

const BRAND = {
  primary: "#6D28FF",
  primaryDark: "#5B21D9",
  primarySoft: "#F4EEFF",
  borderSoft: "#E9DFFF",
};

export function BrowseDiscoverySection({
  location = "Nashville, TN",
  rows,
}: BrowseDiscoverySectionProps) {
  return (
    <section className="section-container py-12 md:py-16">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex justify-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-2.5 py-2 shadow-[0_8px_24px_rgba(15,23,42,0.06)]">
            <div className="inline-flex items-center gap-2 rounded-full px-3 py-1.5">
              <MapPin className="h-4 w-4" style={{ color: BRAND.primary }} />
              <span className="text-sm font-semibold text-slate-950">
                {location}
              </span>
            </div>

            <button
              type="button"
              className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
            >
              Edit
            </button>

            <button
              type="button"
              className="rounded-full px-4 py-1.5 text-xs font-semibold text-white transition"
              style={{
                backgroundColor: BRAND.primary,
                boxShadow: "0 10px 24px rgba(109,40,255,0.22)",
              }}
            >
              Explore
            </button>
          </div>
        </div>

        <div className="space-y-12">
          {rows.map((row) => (
            <BrowseRowBlock key={row.id} row={row} />
          ))}
        </div>
      </div>
    </section>
  );
}

function BrowseRowBlock({ row }: { row: BrowseRow }) {
  if (!row.items.length) return null;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-[26px] font-semibold tracking-[-0.04em] text-slate-950 md:text-[30px]">
          {row.title}
        </h2>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={`Previous ${row.title}`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            aria-label={`Next ${row.title}`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        className={cn(
          "grid gap-4",
          row.variant === "wide"
            ? "grid-cols-1 md:grid-cols-2"
            : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4"
        )}
      >
        {row.items.map((item) =>
          row.variant === "wide" ? (
            <WideBrowseCard key={item.id} item={item} />
          ) : (
            <CompactBrowseCard key={item.id} item={item} />
          )
        )}
      </div>
    </div>
  );
}

function CompactBrowseCard({ item }: { item: BrowseCardItem }) {
  return (
    <article className="group overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-[0_10px_28px_rgba(15,23,42,0.05)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_36px_rgba(15,23,42,0.08)]">
      <div className="relative aspect-[1.7/1] overflow-hidden rounded-t-[24px] bg-slate-100">
        <Image
          src={item.image}
          alt={item.title}
          fill
          className="object-cover transition duration-500 group-hover:scale-[1.025]"
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/8 to-transparent" />

        {item.date ? (
          <div className="absolute left-3 top-3 rounded-[12px] border border-white/80 bg-white/95 px-2.5 py-1.5 shadow-sm backdrop-blur">
            <p
              className="text-[10px] font-bold uppercase leading-none tracking-[0.08em]"
              style={{ color: BRAND.primary }}
            >
              {item.date.month}
            </p>
            <p className="mt-0.5 text-sm font-bold leading-none text-slate-950">
              {item.date.day}
            </p>
          </div>
        ) : null}

        <button
          type="button"
          aria-label={`Save ${item.title}`}
          className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/70 bg-white/92 text-slate-700 shadow-sm transition hover:bg-white"
        >
          <Heart className="h-4 w-4" />
        </button>
      </div>

      <div className="flex items-center justify-between gap-3 p-4">
        <div className="min-w-0">
          <h3 className="truncate text-[15px] font-semibold tracking-[-0.02em] text-slate-950 md:text-base">
            {item.title}
          </h3>
          <p className="mt-1 text-sm text-slate-500">{item.subtitle}</p>
        </div>

        <button
          type="button"
          aria-label={`Open ${item.title}`}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white transition"
          style={{
            backgroundColor: BRAND.primary,
            boxShadow: "0 10px 20px rgba(109,40,255,0.18)",
          }}
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}

function WideBrowseCard({ item }: { item: BrowseCardItem }) {
  return (
    <article className="group overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-[0_10px_28px_rgba(15,23,42,0.05)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_36px_rgba(15,23,42,0.08)]">
      <div className="relative aspect-[2.2/1] overflow-hidden rounded-t-[24px] bg-slate-100">
        <Image
          src={item.image}
          alt={item.title}
          fill
          className="object-cover transition duration-500 group-hover:scale-[1.025]"
          sizes="(max-width: 768px) 100vw, 50vw"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/8 to-transparent" />

        <button
          type="button"
          aria-label={`Save ${item.title}`}
          className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/70 bg-white/92 text-slate-700 shadow-sm transition hover:bg-white"
        >
          <Heart className="h-4 w-4" />
        </button>
      </div>

      <div className="flex items-center justify-between gap-3 p-4">
        <div className="min-w-0">
          <h3 className="truncate text-lg font-semibold tracking-[-0.03em] text-slate-950">
            {item.title}
          </h3>
          <p className="mt-1 text-sm text-slate-500">{item.subtitle}</p>
        </div>

        <button
          type="button"
          aria-label={`Open ${item.title}`}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white transition"
          style={{
            backgroundColor: BRAND.primary,
            boxShadow: "0 10px 20px rgba(109,40,255,0.18)",
          }}
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}