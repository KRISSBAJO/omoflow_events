"use client";

import { ArrowRight } from "lucide-react";
import { PerformerTile } from "@/components/ui/performer-tile";
import { SectionHeading } from "@/components/ui/section-heading";
import type { PerformerCard } from "@/types/landing";

type TrendingSectionProps = {
  items: PerformerCard[];
  favorites: string[];
  onFavorite: (id: string) => void;
};

export function TrendingSection({
  items,
  favorites,
  onFavorite,
}: TrendingSectionProps) {
  const [first, second, third, fourth, fifth, sixth, seventh, eighth] = items;

  const secondaryItems = [
    second,
    third,
    fourth,
    fifth,
    sixth,
    seventh,
    eighth,
  ].filter((performer): performer is PerformerCard => Boolean(performer));

  return (
    <section className="section-container py-14 md:py-20">
      <SectionHeading
        kicker="Trending now"
        title="Performers shaping attention right now"
        description="A refined view of standout artists and live personalities, presented through a cleaner and more premium discovery layout."
        action={
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-full border border-[rgba(109,40,255,0.16)] bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-[0_8px_22px_rgba(15,23,42,0.05)] transition hover:border-[rgba(109,40,255,0.3)] hover:bg-[rgba(109,40,255,0.04)] hover:text-[#6D28FF]"
          >
            View ranking
            <ArrowRight className="h-4 w-4" />
          </button>
        }
      />

      <div className="mt-10 grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
        {first ? (
          <PerformerTile
            performer={first}
            large
            favorite={favorites.includes(first.id)}
            onFavorite={onFavorite}
          />
        ) : null}

        <div className="grid gap-5 sm:grid-cols-2">
          {secondaryItems.map((performer) => (
            <PerformerTile
              key={performer.id}
              performer={performer}
              favorite={favorites.includes(performer.id)}
              onFavorite={onFavorite}
            />
          ))}
        </div>
      </div>
    </section>
  );
}