"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PerformerCard } from "@/types/landing";

type PerformerTileProps = {
  performer: PerformerCard;
  large?: boolean;
  favorite: boolean;
  onFavorite: (id: string) => void;
};

const BRAND = {
  primary: "#6D28FF",
  primarySoft: "#F4EEFF",
};

export function PerformerTile({
  performer,
  large = false,
  favorite,
  onFavorite,
}: PerformerTileProps) {
  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className={cn(
        "group relative overflow-hidden rounded-[24px] border border-slate-200 bg-slate-100 shadow-[0_12px_30px_rgba(15,23,42,0.07)]",
        large ? "min-h-[380px]" : "min-h-[220px]"
      )}
    >
      <Image
        src={performer.image}
        alt={performer.name}
        fill
        className="object-cover transition duration-500 group-hover:scale-[1.02]"
        sizes={
          large
            ? "(max-width: 768px) 100vw, 46vw"
            : "(max-width: 768px) 100vw, 24vw"
        }
      />

      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/18 to-transparent" />
      <div
        className="absolute inset-0 opacity-[0.12]"
        style={{
          background:
            "linear-gradient(180deg, rgba(109,40,255,0.18) 0%, rgba(109,40,255,0) 55%)",
        }}
      />

      <div className="absolute left-4 right-4 top-4 flex items-center justify-between gap-3">
        <span className="inline-flex h-10 min-w-[42px] items-center justify-center rounded-full border border-white/70 bg-white/92 px-3 text-sm font-semibold text-slate-950 shadow-sm">
          #{performer.rank}
        </span>

        <button
          type="button"
          aria-label={favorite ? "Remove performer from favorites" : "Save performer"}
          onClick={() => onFavorite(performer.id)}
          className={cn(
            "inline-flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-md transition-colors duration-200",
            favorite
              ? "border-transparent text-white"
              : "border-white/30 bg-white/12 text-white hover:bg-white/22"
          )}
          style={
            favorite
              ? {
                  backgroundColor: BRAND.primary,
                  boxShadow: "0 10px 24px rgba(109,40,255,0.22)",
                }
              : undefined
          }
        >
          <Heart className={cn("h-4.5 w-4.5", favorite && "fill-current")} />
        </button>
      </div>

      <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
        <div className="max-w-[85%]">
          <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.14em] text-white/72">
            Trending performer
          </p>

          <h3
            className={cn(
              "font-semibold tracking-[-0.04em] text-white",
              large ? "text-3xl md:text-[2rem]" : "text-xl md:text-2xl"
            )}
          >
            {performer.name}
          </h3>

          <p className="mt-2 text-sm leading-6 text-white/78">
            {performer.tagline}
          </p>
        </div>
      </div>
    </motion.article>
  );
}