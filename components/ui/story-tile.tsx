"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import type { StoryCard } from "@/types/landing";

type StoryTileProps = {
  story: StoryCard;
};

const BRAND = {
  primary: "#6D28FF",
};

export function StoryTile({ story }: StoryTileProps) {
  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="group overflow-hidden rounded-[22px] border border-white/10 bg-white/6 shadow-[0_12px_30px_rgba(4,15,38,0.14)] backdrop-blur-sm"
    >
      <div className="relative aspect-[3/4] overflow-hidden rounded-[20px] m-2">
        <Image
          src={story.image}
          alt={story.title}
          fill
          className="object-cover transition duration-500 group-hover:scale-[1.025]"
          sizes="(max-width: 768px) 50vw, 25vw"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/82 via-slate-950/18 to-transparent" />

        <div
          className="absolute inset-0 opacity-[0.10]"
          style={{
            background:
              "linear-gradient(180deg, rgba(109,40,255,0.22) 0%, rgba(109,40,255,0) 52%)",
          }}
        />

        <div className="absolute inset-x-0 bottom-0 p-5">
          <p
            className="mb-2 text-[11px] font-medium uppercase tracking-[0.14em]"
            style={{ color: "#D6C2FF" }}
          >
            Premium moment
          </p>

          <h3 className="text-lg font-semibold tracking-[-0.03em] text-white md:text-[1.15rem]">
            {story.title}
          </h3>

          <p className="mt-2 text-sm leading-6 text-white/74">
            {story.description}
          </p>

          <div className="mt-4 h-[2px] w-10 rounded-full" style={{ backgroundColor: BRAND.primary }} />
        </div>
      </div>
    </motion.article>
  );
}