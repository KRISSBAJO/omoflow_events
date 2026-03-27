"use client";

import { LocateFixed, MapPinned } from "lucide-react";

import type { ResolvedLocationResult } from "@/types/geo";

type LocationResolverCardProps = {
  title?: string;
  description?: string;
  lat: string;
  lng: string;
  onLatChange: (value: string) => void;
  onLngChange: (value: string) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void | Promise<void>;
  isLoading?: boolean;
  error?: string;
  result?: ResolvedLocationResult | null;
  actionLabel?: string;
  onApplyResult?: (() => void) | null;
  applyLabel?: string;
};

export function LocationResolverCard({
  title = "Coordinate Resolver",
  description = "Resolve latitude and longitude into the nearest supported operational location.",
  lat,
  lng,
  onLatChange,
  onLngChange,
  onSubmit,
  isLoading = false,
  error,
  result,
  actionLabel = "Resolve coordinates",
  onApplyResult = null,
  applyLabel = "Apply to draft",
}: LocationResolverCardProps) {
  return (
    <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_16px_40px_rgba(15,23,42,0.05)]">
      <div className="border-b border-slate-100 bg-[linear-gradient(135deg,#ffffff_0%,#f8f5ff_55%,#edf5ff_100%)] px-5 py-5">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#6D28FF] shadow-[0_8px_20px_rgba(15,23,42,0.06)]">
            <LocateFixed className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-base font-semibold text-slate-950">{title}</h3>
            <p className="mt-1 text-sm leading-6 text-slate-500">{description}</p>
          </div>
        </div>
      </div>

      <div className="space-y-5 px-5 py-5">
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-3 md:grid-cols-2">
            <input
              value={lat}
              onChange={(event) => onLatChange(event.target.value)}
              placeholder="Latitude"
              className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
            />
            <input
              value={lng}
              onChange={(event) => onLngChange(event.target.value)}
              placeholder="Longitude"
              className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
            />
          </div>

          {error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#6D28FF] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#5b21d8] disabled:opacity-60"
          >
            <LocateFixed className="h-4 w-4" />
            {isLoading ? "Resolving..." : actionLabel}
          </button>
        </form>

        {result ? (
          <div className="rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-[#6D28FF]">
                  <MapPinned className="h-4.5 w-4.5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-950">
                    {result.matchedCity}, {result.matchedCountry}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {result.matchedState || "No state region"} • {result.matchedCountryCode}
                  </p>
                </div>
              </div>

              {onApplyResult ? (
                <button
                  type="button"
                  onClick={onApplyResult}
                  className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#6D28FF]/30 hover:text-[#6D28FF]"
                >
                  {applyLabel}
                </button>
              ) : null}
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-white px-3 py-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Timezone
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-950">
                  {result.timezone || "Unavailable"}
                </p>
              </div>
              <div className="rounded-2xl bg-white px-3 py-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Match distance
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-950">
                  {typeof result.distanceKm === "number"
                    ? `${result.distanceKm.toFixed(1)} km`
                    : "Unknown"}
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
