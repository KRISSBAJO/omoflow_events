"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { EventCard } from "@/components/ui/event-card";
import { SectionHeading } from "@/components/ui/section-heading";
import type { EventCard as EventCardType } from "@/types/landing";

type EventsSectionProps = {
  items: EventCardType[];
  favorites: string[];
  onFavorite: (id: string) => void;
};

export function EventsSection({
  items,
  favorites,
  onFavorite,
}: EventsSectionProps) {
  return (
    <section className="section-container py-12 md:py-18">
      <SectionHeading
        kicker="Near you"
        title="Events worth discovering in your city"
        description="Browse current listings through a cleaner, faster, and more premium event discovery experience."
        action={
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-full border border-[rgba(109,40,255,0.16)] bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-[0_8px_24px_rgba(15,23,42,0.05)] transition hover:border-[rgba(109,40,255,0.3)] hover:bg-[rgba(109,40,255,0.04)] hover:text-[#6D28FF]"
          >
            View all
            <ArrowUpRight className="h-4 w-4" />
          </button>
        }
      />

      <motion.div
        layout
        className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-4"
        transition={{ duration: 0.24, ease: "easeOut" }}
      >
        {items.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            isFavorite={favorites.includes(event.id)}
            onFavorite={onFavorite}
          />
        ))}
      </motion.div>
    </section>
  );
}