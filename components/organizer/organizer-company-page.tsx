"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Compass,
  Globe2,
  Landmark,
  LocateFixed,
  MapPinned,
  Search,
} from "lucide-react";

import { OrganizerShell } from "@/components/organizer/organizer-shell";
import {
  OrganizerMetricCard,
  OrganizerPanelCard,
  OrganizerSimpleNotice,
} from "@/components/organizer/organizer-ui";
import { OrganizerVenueWorkspace } from "@/components/organizer/organizer-venue-workspace";
import { useGeo } from "@/hooks/use-geo";

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-[22px] border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
      {text}
    </div>
  );
}

export function OrganizerCompanyPage() {
  const {
    countries,
    states,
    cities,
    currencies,
    resolvedLocation,
    meta,
    isLoading,
    error,
    loadCountries,
    loadStatesByCountry,
    loadCities,
    loadCurrencies,
    resolveLocation,
  } = useGeo();

  const [countryQuery, setCountryQuery] = useState("");
  const [selectedCountryCode, setSelectedCountryCode] = useState("");
  const [cityQuery, setCityQuery] = useState("");
  const [stateCode, setStateCode] = useState("");
  const [resolver, setResolver] = useState({
    lat: "6.5244",
    lng: "3.3792",
  });
  const [pageError, setPageError] = useState("");

  useEffect(() => {
    void loadCountries({ q: countryQuery || undefined });
  }, [countryQuery, loadCountries]);

  useEffect(() => {
    void loadCurrencies();
  }, [loadCurrencies]);

  useEffect(() => {
    if (!selectedCountryCode && countries[0]?.iso2) {
      setSelectedCountryCode(countries[0].iso2);
    }
  }, [countries, selectedCountryCode]);

  useEffect(() => {
    if (!selectedCountryCode) return;

    void loadStatesByCountry(selectedCountryCode);
  }, [selectedCountryCode, loadStatesByCountry]);

  useEffect(() => {
    if (!selectedCountryCode) return;

    void loadCities({
      countryCode: selectedCountryCode,
      stateCode: stateCode || undefined,
      q: cityQuery || undefined,
      pageSize: 12,
    });
  }, [selectedCountryCode, stateCode, cityQuery, loadCities]);

  const selectedCountry = useMemo(
    () => countries.find((country) => country.iso2 === selectedCountryCode) ?? null,
    [countries, selectedCountryCode],
  );

  async function handleResolveLocation(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPageError("");

    const lat = Number(resolver.lat);
    const lng = Number(resolver.lng);

    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      setPageError("Latitude and longitude must be valid numbers.");
      return;
    }

    try {
      await resolveLocation({ lat, lng });
    } catch (err) {
      setPageError(
        err instanceof Error ? err.message : "Failed to resolve location",
      );
    }
  }

  return (
    <OrganizerShell
      activeSection="company"
      title="Geo Control Center"
      description="Explore countries, states, cities, currencies, and reverse location matching from one brand-aware operations console."
    >
      <div className="space-y-6">
        {error || pageError ? (
          <OrganizerSimpleNotice title="Geo error" text={pageError || error} />
        ) : null}

        <OrganizerVenueWorkspace />

        <section className="overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-[0_18px_50px_rgba(15,23,42,0.05)]">
          <div className="border-b border-slate-200 bg-[linear-gradient(135deg,#ffffff_0%,#f8f7ff_48%,#eef6ff_100%)] px-6 py-6">
            <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-600">
                  <Compass className="h-3.5 w-3.5 text-[#6D28FF]" />
                  Geographic Intelligence
                </div>

                <h2 className="mt-4 text-3xl font-semibold tracking-[-0.05em] text-slate-950">
                  Build cleaner location flows across organizer operations
                </h2>

                <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
                  This workspace is the foundation for venue setup, event publishing,
                  promotion targeting, and customer profile accuracy. It is shared
                  infrastructure, but presented here for organizer-grade operational use.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 xl:min-w-[360px]">
                <div className="rounded-[24px] border border-slate-200 bg-white px-4 py-4 shadow-[0_10px_24px_rgba(15,23,42,0.05)]">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                    Selected country
                  </p>
                  <p className="mt-2 text-base font-semibold text-slate-950">
                    {selectedCountry?.name || "Choose a country"}
                  </p>
                </div>

                <div className="rounded-[24px] border border-slate-200 bg-white px-4 py-4 shadow-[0_10px_24px_rgba(15,23,42,0.05)]">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                    Resolver state
                  </p>
                  <p className="mt-2 text-base font-semibold text-slate-950">
                    {resolvedLocation ? "Matched" : "Ready"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-4 px-6 py-6 md:grid-cols-2 xl:grid-cols-4">
            <OrganizerMetricCard label="Countries" value={String(countries.length)} />
            <OrganizerMetricCard label="States" value={String(states.length)} />
            <OrganizerMetricCard label="City results" value={String(cities.length)} />
            <OrganizerMetricCard
              label="Currencies"
              value={String(currencies.length)}
              delta={isLoading ? "Refreshing" : undefined}
            />
          </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          <OrganizerPanelCard
            title="Country Directory"
            description="Search reference countries and select one to drive downstream state and city discovery."
          >
            <div className="space-y-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={countryQuery}
                  onChange={(e) => setCountryQuery(e.target.value)}
                  placeholder="Search by country, ISO2, or ISO3"
                  className="w-full rounded-2xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#6D28FF]"
                />
              </div>

              {countries.length ? (
                <div className="grid gap-3 md:grid-cols-2">
                  {countries.slice(0, 8).map((country) => {
                    const active = country.iso2 === selectedCountryCode;

                    return (
                      <button
                        key={country.iso2}
                        type="button"
                        onClick={() => {
                          setSelectedCountryCode(country.iso2);
                          setStateCode("");
                        }}
                        className={cx(
                          "rounded-[24px] border px-4 py-4 text-left transition",
                          active
                            ? "border-[#d9ccff] bg-[#f4eeff]"
                            : "border-slate-200 bg-slate-50 hover:border-slate-300 hover:bg-white",
                        )}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-slate-950">
                              {country.name}
                            </p>
                            <p className="mt-1 text-xs uppercase tracking-[0.14em] text-slate-500">
                              {country.iso2}
                              {country.iso3 ? ` / ${country.iso3}` : ""}
                            </p>
                          </div>
                          <span className="inline-flex rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-[#6D28FF]">
                            {country.region || "Global"}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <EmptyState text="No countries found for the current query." />
              )}
            </div>
          </OrganizerPanelCard>

          <OrganizerPanelCard
            title="Reverse Location Resolver"
            description="Resolve latitude and longitude to the nearest available city reference."
          >
            <form onSubmit={handleResolveLocation} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <input
                  value={resolver.lat}
                  onChange={(e) =>
                    setResolver((prev) => ({ ...prev, lat: e.target.value }))
                  }
                  placeholder="Latitude"
                  className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none transition focus:border-[#6D28FF]"
                />

                <input
                  value={resolver.lng}
                  onChange={(e) =>
                    setResolver((prev) => ({ ...prev, lng: e.target.value }))
                  }
                  placeholder="Longitude"
                  className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none transition focus:border-[#6D28FF]"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#6D28FF] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#5b21d8] disabled:opacity-60"
              >
                <LocateFixed className="h-4 w-4" />
                {isLoading ? "Resolving..." : "Resolve Coordinates"}
              </button>
            </form>

            {resolvedLocation ? (
              <div className="mt-6 rounded-[24px] border border-slate-200 bg-slate-50 p-5">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#6D28FF] shadow-[0_10px_20px_rgba(15,23,42,0.06)]">
                    <MapPinned className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-950">
                      {resolvedLocation.matchedCity}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {resolvedLocation.matchedState || "No state"} •{" "}
                      {resolvedLocation.matchedCountry}
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid gap-3 md:grid-cols-2">
                  <div className="rounded-2xl bg-white px-4 py-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Country code
                    </p>
                    <p className="mt-2 text-sm font-semibold text-slate-950">
                      {resolvedLocation.matchedCountryCode}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white px-4 py-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Timezone
                    </p>
                    <p className="mt-2 text-sm font-semibold text-slate-950">
                      {resolvedLocation.timezone || "Unavailable"}
                    </p>
                  </div>
                </div>
              </div>
            ) : null}
          </OrganizerPanelCard>
        </div>

        <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <OrganizerPanelCard
            title="State Registry"
            description="Browse active state or regional references for the selected country."
          >
            {selectedCountry ? (
              <div className="mb-4 rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Active country
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-950">
                  {selectedCountry.name}
                </p>
              </div>
            ) : null}

            {states.length ? (
              <div className="space-y-3">
                {states.slice(0, 10).map((state) => {
                  const active = state.code === stateCode;

                  return (
                    <button
                      key={state.code}
                      type="button"
                      onClick={() =>
                        setStateCode((prev) => (prev === state.code ? "" : state.code))
                      }
                      className={cx(
                        "flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition",
                        active
                          ? "border-[#d9ccff] bg-[#f4eeff]"
                          : "border-slate-200 bg-white hover:bg-slate-50",
                      )}
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-950">
                          {state.name}
                        </p>
                        <p className="mt-1 text-xs uppercase tracking-[0.14em] text-slate-500">
                          {state.code}
                        </p>
                      </div>
                      <span className="text-xs font-medium text-slate-500">
                        {state.country?.iso2 || selectedCountryCode}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <EmptyState text="No states available for the selected country yet." />
            )}
          </OrganizerPanelCard>

          <OrganizerPanelCard
            title="City Explorer"
            description="Search active cities with pagination-aware result totals, country filtering, and state refinement."
          >
            <div className="grid gap-4 md:grid-cols-[1fr_220px]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={cityQuery}
                  onChange={(e) => setCityQuery(e.target.value)}
                  placeholder="Search cities"
                  className="w-full rounded-2xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#6D28FF]"
                />
              </div>

              <select
                value={stateCode}
                onChange={(e) => setStateCode(e.target.value)}
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              >
                <option value="">All states</option>
                {states.map((state) => (
                  <option key={state.code} value={state.code}>
                    {state.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
              <span className="rounded-full bg-slate-100 px-3 py-1.5">
                Total results: {meta.total}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1.5">
                Page size: {meta.pageSize}
              </span>
            </div>

            {cities.length ? (
              <div className="mt-5 grid gap-3 md:grid-cols-2">
                {cities.map((city) => (
                  <div
                    key={`${city.name}-${city.stateRegion?.code || "state"}-${city.country?.iso2 || "country"}`}
                    className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-950">
                          {city.name}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {city.stateRegion?.name || "No state"} •{" "}
                          {city.country?.name || selectedCountry?.name || "No country"}
                        </p>
                      </div>

                      <span className="inline-flex rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-[#6D28FF]">
                        {city.country?.iso2 || selectedCountryCode || "N/A"}
                      </span>
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl bg-white px-3 py-3">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                          Population
                        </p>
                        <p className="mt-2 text-sm font-semibold text-slate-950">
                          {city.population?.toLocaleString() || "Unknown"}
                        </p>
                      </div>

                      <div className="rounded-2xl bg-white px-3 py-3">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                          Timezone
                        </p>
                        <p className="mt-2 text-sm font-semibold text-slate-950">
                          {city.timezone || "Unavailable"}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-5">
                <EmptyState text="No cities match the current country, state, and search filters." />
              </div>
            )}
          </OrganizerPanelCard>
        </div>

        <OrganizerPanelCard
          title="Currency Registry"
          description="Reference active platform currencies for pricing, payouts, and localized event setup."
        >
          {currencies.length ? (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              {currencies.slice(0, 12).map((currency) => (
                <div
                  key={currency.code}
                  className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-950">
                        {currency.code}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {currency.name || "Unnamed currency"}
                      </p>
                    </div>
                    <span className="inline-flex h-10 min-w-10 items-center justify-center rounded-2xl bg-white px-3 text-sm font-semibold text-[#6D28FF] shadow-[0_8px_18px_rgba(15,23,42,0.05)]">
                      {currency.symbol || currency.code.slice(0, 1)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState text="No active currencies are currently available." />
          )}
        </OrganizerPanelCard>
      </div>
    </OrganizerShell>
  );
}
