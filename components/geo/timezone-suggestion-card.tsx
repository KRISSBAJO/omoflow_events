"use client";

import { Clock3, Globe2 } from "lucide-react";

type TimezoneSuggestionCardProps = {
  title?: string;
  description?: string;
  timezone?: string | null;
  countryCode?: string | null;
  stateLabel?: string | null;
  cityLabel?: string | null;
  sourceLabel?: string | null;
  onApply?: (() => void) | null;
  applyLabel?: string;
};

export function TimezoneSuggestionCard({
  title = "Timezone Recommendation",
  description = "Use the strongest available geo signal to keep venues and future event sessions regionally accurate.",
  timezone,
  countryCode,
  stateLabel,
  cityLabel,
  sourceLabel,
  onApply = null,
  applyLabel = "Use timezone",
}: TimezoneSuggestionCardProps) {
  return (
    <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_16px_40px_rgba(15,23,42,0.05)]">
      <div className="border-b border-slate-100 bg-[linear-gradient(135deg,#ffffff_0%,#f8f5ff_55%,#edf5ff_100%)] px-5 py-5">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#6D28FF] shadow-[0_8px_20px_rgba(15,23,42,0.06)]">
            <Clock3 className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-base font-semibold text-slate-950">{title}</h3>
            <p className="mt-1 text-sm leading-6 text-slate-500">{description}</p>
          </div>
        </div>
      </div>

      <div className="space-y-4 px-5 py-5">
        <div className="rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-4">
          <div className="flex items-center gap-2">
            <Clock3 className="h-4 w-4 text-[#6D28FF]" />
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
              Suggested timezone
            </p>
          </div>
          <p className="mt-2 text-lg font-semibold text-slate-950">
            {timezone || "Waiting for location signal"}
          </p>
          {sourceLabel ? (
            <p className="mt-2 text-sm text-slate-500">Source: {sourceLabel}</p>
          ) : null}
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white px-3 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
              Country
            </p>
            <p className="mt-2 text-sm font-semibold text-slate-950">
              {countryCode || "Not set"}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white px-3 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
              State
            </p>
            <p className="mt-2 text-sm font-semibold text-slate-950">
              {stateLabel || "Not set"}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white px-3 py-3">
            <div className="flex items-center gap-2">
              <Globe2 className="h-3.5 w-3.5 text-[#6D28FF]" />
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                City
              </p>
            </div>
            <p className="mt-2 text-sm font-semibold text-slate-950">
              {cityLabel || "Not set"}
            </p>
          </div>
        </div>

        {onApply && timezone ? (
          <button
            type="button"
            onClick={onApply}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-[#6D28FF]/30 hover:text-[#6D28FF]"
          >
            <Clock3 className="h-4 w-4" />
            {applyLabel}
          </button>
        ) : null}
      </div>
    </div>
  );
}
