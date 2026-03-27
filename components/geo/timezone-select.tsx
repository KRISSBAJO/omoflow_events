"use client";

import { Clock3, Search, type ReactNode, useMemo, useState } from "react";

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

const FALLBACK_TIMEZONES = [
  "UTC",
  "Africa/Cairo",
  "Africa/Johannesburg",
  "Africa/Lagos",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/New_York",
  "America/Phoenix",
  "Asia/Dubai",
  "Asia/Hong_Kong",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Sydney",
  "Europe/Berlin",
  "Europe/London",
  "Europe/Paris",
  "Pacific/Auckland",
] as const;

type FieldShellProps = {
  label: string;
  description?: string;
  children: ReactNode;
};

function FieldShell({ label, description, children }: FieldShellProps) {
  return (
    <div className="space-y-2">
      <div>
        <label className="text-sm font-medium text-slate-700">{label}</label>
        {description ? (
          <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
        ) : null}
      </div>
      {children}
    </div>
  );
}

type TimezoneSelectProps = {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
};

export function TimezoneSelect({
  value,
  onChange,
  label = "Timezone",
  description = "Search and select a canonical IANA timezone.",
  disabled = false,
}: TimezoneSelectProps) {
  const [search, setSearch] = useState("");

  const timezones = useMemo(() => {
    const supportedValuesOf = Intl.supportedValuesOf as
      | ((key: "timeZone") => string[])
      | undefined;

    if (typeof supportedValuesOf === "function") {
      return supportedValuesOf("timeZone");
    }

    return [...FALLBACK_TIMEZONES];
  }, []);

  const options = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return timezones;
    }

    return timezones.filter((timezone) =>
      timezone.toLowerCase().includes(query),
    );
  }, [search, timezones]);

  return (
    <FieldShell label={label} description={description}>
      <div className="space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search timezones"
            disabled={disabled}
            className="w-full rounded-2xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-[#6D28FF] disabled:cursor-not-allowed disabled:bg-slate-100"
          />
        </div>

        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#6D28FF]">
            <Clock3 className="h-4 w-4" />
          </span>
          <select
            value={value}
            onChange={(event) => onChange(event.target.value)}
            disabled={disabled}
            className={cx(
              "w-full appearance-none rounded-2xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-[#6D28FF]",
              "disabled:cursor-not-allowed disabled:bg-slate-100",
            )}
          >
            <option value="">Choose a timezone</option>
            {options.map((timezone) => (
              <option key={timezone} value={timezone}>
                {timezone}
              </option>
            ))}
          </select>
        </div>

        {!options.length ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs text-slate-500">
            No timezones match the current search.
          </div>
        ) : null}
      </div>
    </FieldShell>
  );
}
