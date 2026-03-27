"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight, Heart, MapPin } from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import type { EventCard as EventCardType } from "@/types/landing";

type EventCardProps = {
  event: EventCardType;
  isFavorite: boolean;
  onFavorite: (id: string) => void;
};

const BRAND = {
  primary: "#6D28FF",
  primaryDark: "#5B21D9",
  primarySoft: "#F4EEFF",
  borderSoft: "#E9DFFF",
};

function getDateParts(label: string) {
  const parts = label.trim().replace(",", "").split(/\s+/);
  return {
    month: parts[0] ?? "",
    day: parts[1] ?? "",
  };
}

export function EventCard({ event, isFavorite, onFavorite }: EventCardProps) {
  const { month, day } = getDateParts(event.startsDateLabel);

  return (
    <motion.article
      layout
      whileHover={{ y: -3 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="group overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-[0_10px_28px_rgba(15,23,42,0.05)]"
    >
      <div className="relative m-2 aspect-[4/3] overflow-hidden rounded-[18px] bg-slate-100">
        <Image
          src={event.image}
          alt={event.title}
          fill
          className="object-cover transition duration-500 group-hover:scale-[1.025]"
          sizes="(max-width: 768px) 100vw, 25vw"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/10 to-transparent" />

        <button
          type="button"
          aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
          onClick={() => onFavorite(event.id)}
          className={cn(
            "absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full border shadow-sm backdrop-blur transition",
            isFavorite
              ? "border-transparent text-white"
              : "border-white/70 bg-white/90 text-slate-700 hover:bg-white"
          )}
          style={
            isFavorite
              ? {
                  backgroundColor: BRAND.primary,
                  boxShadow: "0 10px 24px rgba(109,40,255,0.22)",
                }
              : undefined
          }
        >
          <Heart className={cn("h-4 w-4", isFavorite && "fill-current")} />
        </button>

        <div className="absolute left-3 top-3 rounded-[12px] border border-white/80 bg-white/95 px-2.5 py-1.5 text-center shadow-sm backdrop-blur">
          <p
            className="text-[10px] font-bold uppercase leading-none tracking-[0.08em]"
            style={{ color: BRAND.primary }}
          >
            {month.slice(0, 3)}
          </p>
          <p className="mt-0.5 text-sm font-bold leading-none text-slate-950">
            {day}
          </p>
        </div>

        {event.badge ? (
          <div className="absolute bottom-3 left-3 rounded-full bg-slate-950/72 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-sm">
            {event.badge}
          </div>
        ) : null}
      </div>

      <div className="flex items-start justify-between gap-3 px-4 pb-4 pt-2">
        <div className="min-w-0 space-y-2">
          <h3 className="line-clamp-1 text-[1.02rem] font-semibold tracking-[-0.03em] text-slate-950 md:text-[1.08rem]">
            {event.title}
          </h3>

          <div className="flex items-center gap-2 text-sm text-slate-500">
            <MapPin className="h-4 w-4 shrink-0" style={{ color: BRAND.primary }} />
            <span className="line-clamp-1">
              {event.venue} • {event.city}
            </span>
          </div>

          <p className="text-sm text-slate-500">
            From{" "}
            <span className="text-base font-semibold tracking-[-0.02em] text-slate-950">
              {formatCurrency(event.priceFrom)}
            </span>
          </p>
        </div>

        <button
          type="button"
          aria-label={`View ${event.title}`}
          className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white transition duration-200 group-hover:scale-[1.03]"
          style={{
            backgroundColor: BRAND.primary,
            boxShadow: "0 10px 22px rgba(109,40,255,0.20)",
          }}
        >
          <ArrowUpRight className="h-4.5 w-4.5" />
        </button>
      </div>
    </motion.article>
  );
}