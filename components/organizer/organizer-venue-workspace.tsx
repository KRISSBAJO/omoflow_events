"use client";

import { useEffect, useMemo, useState } from "react";
import { Building2, Layers3, Plus, Save, Warehouse } from "lucide-react";

import {
  CitySelect,
  CountrySelect,
  StateSelect,
} from "@/components/geo/geo-selects";
import { LocationResolverCard } from "@/components/geo/location-resolver-card";
import { TimezoneSuggestionCard } from "@/components/geo/timezone-suggestion-card";
import {
  OrganizerMetricCard,
  OrganizerPanelCard,
  OrganizerSimpleNotice,
} from "@/components/organizer/organizer-ui";
import { useGeo } from "@/hooks/use-geo";
import { useVenues } from "@/hooks/use-venues";
import type { CityRecord } from "@/types/geo";
import type { VenueRecord } from "@/types/venue";

type VenueDraft = {
  name: string;
  slug: string;
  status: string;
  type: string;
  description: string;
  addressLine1: string;
  city: string;
  stateRegion: string;
  postalCode: string;
  countryCode: string;
  timezone: string;
  latitude: string;
  longitude: string;
  maxCapacity: string;
};

const EMPTY_DRAFT: VenueDraft = {
  name: "",
  slug: "",
  status: "DRAFT",
  type: "HALL",
  description: "",
  addressLine1: "",
  city: "",
  stateRegion: "",
  postalCode: "",
  countryCode: "",
  timezone: "",
  latitude: "",
  longitude: "",
  maxCapacity: "",
};

const VENUE_TYPES = ["HALL", "ARENA", "OUTDOOR", "CLUB"] as const;
const VENUE_STATUSES = ["DRAFT", "ACTIVE", "ARCHIVED"] as const;

function toDraft(venue: VenueRecord): VenueDraft {
  return {
    name: venue.name ?? "",
    slug: venue.slug ?? "",
    status: venue.status ?? "DRAFT",
    type: venue.type ?? "HALL",
    description: venue.description ?? "",
    addressLine1: venue.addressLine1 ?? "",
    city: venue.city ?? "",
    stateRegion: venue.stateRegion ?? "",
    postalCode: venue.postalCode ?? "",
    countryCode: venue.countryCode ?? "",
    timezone: venue.timezone ?? "",
    latitude: typeof venue.latitude === "number" ? String(venue.latitude) : "",
    longitude:
      typeof venue.longitude === "number" ? String(venue.longitude) : "",
    maxCapacity:
      typeof venue.maxCapacity === "number" ? String(venue.maxCapacity) : "",
  };
}

function parseOptionalNumber(value: string) {
  if (!value.trim()) {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isNaN(parsed) ? undefined : parsed;
}

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function OrganizerVenueWorkspace() {
  const {
    venues,
    venue,
    meta,
    isLoading: isVenueLoading,
    error: venueError,
    loadVenues,
    loadVenue,
    createVenue,
    updateVenue,
  } = useVenues();
  const {
    resolvedLocation,
    isLoading: isGeoLoading,
    error: geoError,
    resolveLocation,
  } = useGeo();

  const [selectedVenueId, setSelectedVenueId] = useState("");
  const [draft, setDraft] = useState<VenueDraft>(EMPTY_DRAFT);
  const [selectedCity, setSelectedCity] = useState<CityRecord | null>(null);
  const [pageError, setPageError] = useState("");
  const [pageSuccess, setPageSuccess] = useState("");
  const [resolver, setResolver] = useState({
    lat: "6.5244",
    lng: "3.3792",
  });

  useEffect(() => {
    void loadVenues({ pageSize: 10 });
  }, [loadVenues]);

  useEffect(() => {
    if (!selectedVenueId && venues[0]?.id) {
      setSelectedVenueId(venues[0].id);
    }
  }, [selectedVenueId, venues]);

  useEffect(() => {
    if (!selectedVenueId) {
      return;
    }

    void loadVenue(selectedVenueId);
  }, [loadVenue, selectedVenueId]);

  useEffect(() => {
    if (!venue || venue.id !== selectedVenueId) {
      return;
    }

    setDraft(toDraft(venue));
  }, [selectedVenueId, venue]);

  const activeVenue = venue && venue.id === selectedVenueId ? venue : null;

  const suggestedTimezone =
    (selectedCity?.timezone ?? resolvedLocation?.timezone ?? draft.timezone) || "";

  const totalLayouts = useMemo(
    () => venues.reduce((sum, item) => sum + Number(item._count?.layouts ?? 0), 0),
    [venues],
  );

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPageError("");
    setPageSuccess("");

    if (!draft.name.trim()) {
      setPageError("Venue name is required.");
      return;
    }

    try {
      const payload = {
        name: draft.name.trim(),
        slug: draft.slug.trim() || undefined,
        status: draft.status || undefined,
        type: draft.type || undefined,
        description: draft.description.trim() || undefined,
        addressLine1: draft.addressLine1.trim() || undefined,
        city: draft.city.trim() || undefined,
        stateRegion: draft.stateRegion.trim() || undefined,
        postalCode: draft.postalCode.trim() || undefined,
        countryCode: draft.countryCode.trim() || undefined,
        timezone: draft.timezone.trim() || undefined,
        latitude: parseOptionalNumber(draft.latitude),
        longitude: parseOptionalNumber(draft.longitude),
        maxCapacity: parseOptionalNumber(draft.maxCapacity),
      };

      if (selectedVenueId) {
        const updated = await updateVenue(selectedVenueId, payload);
        setDraft(toDraft(updated));
        setPageSuccess("Venue updated successfully.");
      } else {
        const created = await createVenue(payload);
        setSelectedVenueId(created.id);
        setDraft(toDraft(created));
        setPageSuccess("Venue draft created successfully.");
      }
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Failed to save venue.");
    }
  }

  async function handleResolveLocation(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPageError("");

    const lat = Number(resolver.lat);
    const lng = Number(resolver.lng);

    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      setPageError("Latitude and longitude must be valid numbers.");
      return;
    }

    try {
      await resolveLocation({ lat, lng });
    } catch (error) {
      setPageError(
        error instanceof Error ? error.message : "Failed to resolve location.",
      );
    }
  }

  return (
    <div className="space-y-6">
      {pageError || pageSuccess || venueError || geoError ? (
        <OrganizerSimpleNotice
          title={pageSuccess ? "Saved" : "Venue workspace"}
          text={pageSuccess || pageError || venueError || geoError}
        />
      ) : null}

      <section className="overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-[0_18px_50px_rgba(15,23,42,0.05)]">
        <div className="border-b border-slate-200 bg-[linear-gradient(135deg,#ffffff_0%,#f8f7ff_48%,#eef6ff_100%)] px-6 py-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-600">
            <Building2 className="h-3.5 w-3.5 text-[#6D28FF]" />
            Venue Command Center
          </div>
          <h2 className="mt-4 text-3xl font-semibold tracking-[-0.05em] text-slate-950">
            Design your venue records with stronger geo and operations logic
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
            Build clean venue profiles now so layouts, seatmaps, and future event
            defaults inherit better location, timezone, and operational data.
          </p>
        </div>

        <div className="grid gap-4 px-6 py-6 md:grid-cols-2 xl:grid-cols-4">
          <OrganizerMetricCard label="Venue records" value={String(meta.total || venues.length)} />
          <OrganizerMetricCard label="Layouts tracked" value={String(totalLayouts)} />
          <OrganizerMetricCard label="Selected mode" value={selectedVenueId ? "Edit" : "Create"} />
          <OrganizerMetricCard label="Timezone signal" value={suggestedTimezone || "Pending"} />
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[0.86fr_1.14fr]">
        <OrganizerPanelCard
          title="Venue Portfolio"
          description="Select an existing venue or start a new draft."
        >
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => {
                setSelectedVenueId("");
                setDraft(EMPTY_DRAFT);
                setSelectedCity(null);
                setPageError("");
                setPageSuccess("");
              }}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#6D28FF] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#5b21d8]"
            >
              <Plus className="h-4 w-4" />
              New venue draft
            </button>

            {venues.length ? (
              venues.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedVenueId(item.id)}
                  className={cx(
                    "w-full rounded-[24px] border px-4 py-4 text-left transition",
                    item.id === selectedVenueId
                      ? "border-[#d9ccff] bg-[#f4eeff]"
                      : "border-slate-200 bg-slate-50 hover:border-slate-300 hover:bg-white",
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-950">{item.name}</p>
                      <p className="mt-1 text-sm text-slate-500">
                        {[item.city, item.countryCode].filter(Boolean).join(", ") || "Location pending"}
                      </p>
                    </div>
                    <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#6D28FF]">
                      {item.status}
                    </span>
                  </div>
                </button>
              ))
            ) : (
              <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
                No venues yet. Create your first venue draft.
              </div>
            )}
          </div>
        </OrganizerPanelCard>

        <OrganizerPanelCard
          title="Venue Profile Builder"
          description="Capture the operational record that downstream event workflows will rely on."
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <input
                value={draft.name}
                onChange={(event) => setDraft((prev) => ({ ...prev, name: event.target.value }))}
                placeholder="Venue name"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              />
              <input
                value={draft.slug}
                onChange={(event) => setDraft((prev) => ({ ...prev, slug: event.target.value }))}
                placeholder="Slug"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <select
                value={draft.status}
                onChange={(event) => setDraft((prev) => ({ ...prev, status: event.target.value }))}
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              >
                {VENUE_STATUSES.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <select
                value={draft.type}
                onChange={(event) => setDraft((prev) => ({ ...prev, type: event.target.value }))}
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              >
                {VENUE_TYPES.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <input
                value={draft.maxCapacity}
                onChange={(event) => setDraft((prev) => ({ ...prev, maxCapacity: event.target.value }))}
                placeholder="Max capacity"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              />
            </div>

            <textarea
              value={draft.description}
              onChange={(event) => setDraft((prev) => ({ ...prev, description: event.target.value }))}
              placeholder="Venue description"
              rows={3}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
            />

            <input
              value={draft.addressLine1}
              onChange={(event) => setDraft((prev) => ({ ...prev, addressLine1: event.target.value }))}
              placeholder="Address line 1"
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
            />

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <CountrySelect
                value={draft.countryCode}
                onChange={(value) =>
                  setDraft((prev) => ({
                    ...prev,
                    countryCode: value,
                    stateRegion: "",
                    city: "",
                  }))
                }
              />
              <StateSelect
                countryCode={draft.countryCode}
                value={draft.stateRegion}
                onChange={(value) =>
                  setDraft((prev) => ({
                    ...prev,
                    stateRegion: value,
                    city: "",
                  }))
                }
              />
              <CitySelect
                countryCode={draft.countryCode}
                stateCode={draft.stateRegion}
                value={draft.city}
                onChange={(value) => setDraft((prev) => ({ ...prev, city: value }))}
                onSelect={(city) => {
                  setSelectedCity(city);
                  setDraft((prev) => ({
                    ...prev,
                    city: city?.name ?? prev.city,
                    timezone: city?.timezone ?? prev.timezone,
                    latitude:
                      typeof city?.latitude === "number"
                        ? String(city.latitude)
                        : prev.latitude,
                    longitude:
                      typeof city?.longitude === "number"
                        ? String(city.longitude)
                        : prev.longitude,
                  }));
                }}
              />
              <input
                value={draft.timezone}
                onChange={(event) => setDraft((prev) => ({ ...prev, timezone: event.target.value }))}
                placeholder="Timezone"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <input
                value={draft.latitude}
                onChange={(event) => setDraft((prev) => ({ ...prev, latitude: event.target.value }))}
                placeholder="Latitude"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              />
              <input
                value={draft.longitude}
                onChange={(event) => setDraft((prev) => ({ ...prev, longitude: event.target.value }))}
                placeholder="Longitude"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              />
              <input
                value={draft.postalCode}
                onChange={(event) => setDraft((prev) => ({ ...prev, postalCode: event.target.value }))}
                placeholder="Postal code"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              />
            </div>

            <button
              type="submit"
              disabled={isVenueLoading}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#6D28FF] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#5b21d8] disabled:opacity-60"
            >
              {selectedVenueId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {isVenueLoading ? "Saving..." : selectedVenueId ? "Save venue" : "Create venue"}
            </button>
          </form>
        </OrganizerPanelCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <TimezoneSuggestionCard
          timezone={suggestedTimezone}
          countryCode={draft.countryCode || null}
          stateLabel={draft.stateRegion || null}
          cityLabel={draft.city || null}
          sourceLabel={selectedCity?.timezone ? "Selected city registry" : resolvedLocation?.timezone ? "Coordinate resolver" : null}
          onApply={
            suggestedTimezone
              ? () => setDraft((prev) => ({ ...prev, timezone: suggestedTimezone }))
              : null
          }
          applyLabel="Apply timezone"
        />

        <LocationResolverCard
          lat={resolver.lat}
          lng={resolver.lng}
          onLatChange={(value) => setResolver((prev) => ({ ...prev, lat: value }))}
          onLngChange={(value) => setResolver((prev) => ({ ...prev, lng: value }))}
          onSubmit={handleResolveLocation}
          isLoading={isGeoLoading}
          result={resolvedLocation}
          actionLabel="Resolve venue coordinates"
          onApplyResult={
            resolvedLocation
              ? () =>
                  setDraft((prev) => ({
                    ...prev,
                    countryCode: resolvedLocation.matchedCountryCode || prev.countryCode,
                    stateRegion: resolvedLocation.matchedStateCode || prev.stateRegion,
                    city: resolvedLocation.matchedCity || prev.city,
                    timezone: resolvedLocation.timezone || prev.timezone,
                    latitude: String(resolvedLocation.lat),
                    longitude: String(resolvedLocation.lng),
                  }))
              : null
          }
          applyLabel="Apply matched location"
        />
      </div>

      <OrganizerPanelCard
        title="Layout Readiness"
        description="Use this snapshot to decide when a venue is ready for layout and seatmap work."
      >
        {activeVenue ? (
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4">
              <div className="flex items-center gap-2">
                <Warehouse className="h-4 w-4 text-[#6D28FF]" />
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Venue
                </p>
              </div>
              <p className="mt-2 text-sm font-semibold text-slate-950">{activeVenue.name}</p>
            </div>
            <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4">
              <div className="flex items-center gap-2">
                <Layers3 className="h-4 w-4 text-[#6D28FF]" />
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Layouts
                </p>
              </div>
              <p className="mt-2 text-sm font-semibold text-slate-950">
                {activeVenue.layouts?.length ?? activeVenue._count?.layouts ?? 0}
              </p>
            </div>
            <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-[#6D28FF]" />
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Status
                </p>
              </div>
              <p className="mt-2 text-sm font-semibold text-slate-950">{activeVenue.status}</p>
            </div>
          </div>
        ) : (
          <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
            Select a venue to inspect layout readiness.
          </div>
        )}
      </OrganizerPanelCard>
    </div>
  );
}
