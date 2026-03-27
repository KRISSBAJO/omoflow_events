"use client";

import {
  CalendarDays,
  CircleEllipsis,
  Drama,
  Goal,
  House,
  Music4,
  Ticket,
  Trophy,
} from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { id: "home", icon: House, label: "Home" },
  { id: "sports", icon: Trophy, label: "Sports" },
  { id: "concerts", icon: Music4, label: "Concerts" },
  { id: "festivals", icon: CalendarDays, label: "Festivals" },
  { id: "comedy", icon: Drama, label: "Comedy" },
  { id: "sell", icon: Ticket, label: "Sell Tickets" },
  { id: "teams", icon: Goal, label: "Teams" },
  { id: "more", icon: CircleEllipsis, label: "More" },
];

const BRAND = {
  primary: "#6D28FF",
  primarySoft: "#F4EEFF",
  borderSoft: "#E9DFFF",
};

export function FloatingRail() {
  return (
    <aside className="fixed left-6 top-1/2 z-40 hidden -translate-y-1/2 xl:block">
      <div className="relative">
        <div className="flex flex-col gap-1.5 rounded-[28px] border border-slate-200/80 bg-white/92 p-2.5 shadow-[0_18px_40px_rgba(15,23,42,0.08)] backdrop-blur-xl">
          {items.map(({ id, icon: Icon, label }, index) => {
            const isActive = index === 0;

            return (
              <button
                key={id}
                type="button"
                aria-label={label}
                className={cn(
                  "group relative flex h-11 w-11 items-center justify-center rounded-2xl transition-all duration-200",
                  isActive
                    ? "text-white shadow-[0_10px_24px_rgba(109,40,255,0.22)]"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-950"
                )}
                style={isActive ? { backgroundColor: BRAND.primary } : undefined}
              >
                <Icon className="h-4.5 w-4.5 transition-transform duration-200 group-hover:scale-105" />

                <span className="pointer-events-none absolute left-full ml-3 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 opacity-0 shadow-[0_8px_20px_rgba(15,23,42,0.08)] transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 whitespace-nowrap">
                  {label}
                </span>
              </button>
            );
          })}
        </div>

        <div
          className="absolute -left-2 top-1/2 h-32 w-px -translate-y-1/2"
          style={{
            background:
              "linear-gradient(to bottom, transparent, rgba(109,40,255,0.28), transparent)",
          }}
        />
      </div>
    </aside>
  );
}