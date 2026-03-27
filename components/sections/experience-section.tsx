"use client";

import { StoryTile } from "@/components/ui/story-tile";
import type { StoryCard } from "@/types/landing";

type ExperienceSectionProps = {
  stories: StoryCard[];
};

export function ExperienceSection({ stories }: ExperienceSectionProps) {
  return (
    <section className="section-container py-14 md:py-20">
      <div className="relative overflow-hidden rounded-[28px] border border-slate-800 bg-[#0B0B12] px-6 py-8 text-white shadow-[0_20px_60px_rgba(15,23,42,0.16)] md:px-8 md:py-10">
        {/* soft brand glow */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#6D28FF] to-transparent opacity-80" />
          <div className="absolute -right-16 top-[-40px] h-40 w-40 rounded-full bg-[#6D28FF]/18 blur-3xl" />
          <div className="absolute -left-10 bottom-[-50px] h-36 w-36 rounded-full bg-[#8B5CFF]/12 blur-3xl" />
        </div>

        <div className="relative max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#CDB7FF]">
            Elevated experiences
          </p>

          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.045em] text-white md:text-4xl xl:text-5xl">
            More than entry. A richer live experience.
          </h2>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/72 md:text-base">
            Highlight hospitality, premium access, memorable fan moments, and
            curated add-ons that make the platform feel polished, modern, and
            distinctly higher-end.
          </p>
        </div>

        <div className="relative mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stories.map((story) => (
            <StoryTile key={story.id} story={story} />
          ))}
        </div>
      </div>
    </section>
  );
}