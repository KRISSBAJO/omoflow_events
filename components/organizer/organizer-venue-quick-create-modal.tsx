"use client";

import { Building2, Plus, X } from "lucide-react";
import {
  useEffect,
  useState,
  type FormEvent,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from "react";

import {
  CitySelect,
  CountrySelect,
  StateSelect,
} from "@/components/geo/geo-selects";
import { TimezoneSelect } from "@/components/geo/timezone-select";
import type { CityRecord } from "@/types/geo";
import type {
  CreateVenuePayload,
  VenueRecord,
  VenueType,
} from "@/types/venue";

type VenueQuickDraft = {
  name: string;
  type: VenueType;
  addressLine1: string;
  countryCode: string;
  stateRegion: string;
  city: string;
  timezone: string;
  maxCapacity: string;
  description: string;
  latitude: string;
  longitude: string;
};

type OrganizerVenueQuickCreateModalProps = {
  open: boolean;
  onClose: () => void;
  onCreate: (payload: CreateVenuePayload) => Promise<VenueRecord>;
  onCreated?: (venue: VenueRecord) => void;
  isLoading?: boolean;
  initialCountryCode?: string;
  initialStateRegion?: string;
  initialCity?: string;
  initialTimezone?: string;
  initialCapacity?: string;
};

const DEFAULT_DRAFT: VenueQuickDraft = {
  name: "",
  type: "HALL",
  addressLine1: "",
  countryCode: "",
  stateRegion: "",
  city: "",
  timezone: "",
  maxCapacity: "",
  description: "",
  latitude: "",
  longitude: "",
};

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function parseOptionalNumber(value: string) {
  if (!value.trim()) {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isNaN(parsed) ? undefined : parsed;
}

function FieldLabel({ children }: { children: ReactNode }) {
  return (
    <label className="mb-2 block text-sm font-medium text-slate-700">
      {children}
    </label>
  );
}

function FieldInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cx(
        "w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition",
        "focus:border-brand-500 focus:ring-4 focus:ring-brand-100/60",
        props.className,
      )}
    />
  );
}

function FieldTextarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cx(
        "w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition",
        "focus:border-brand-500 focus:ring-4 focus:ring-brand-100/60",
        props.className,
      )}
    />
  );
}

export function OrganizerVenueQuickCreateModal({
  open,
  onClose,
  onCreate,
  onCreated,
  isLoading = false,
  initialCountryCode = "",
  initialStateRegion = "",
  initialCity = "",
  initialTimezone = "",
  initialCapacity = "",
}: OrganizerVenueQuickCreateModalProps) {
  const [draft, setDraft] = useState<VenueQuickDraft>(DEFAULT_DRAFT);
  const [selectedCity, setSelectedCity] = useState<CityRecord | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) {
      return;
    }

    setDraft({
      ...DEFAULT_DRAFT,
      countryCode: initialCountryCode,
      stateRegion: initialStateRegion,
      city: initialCity,
      timezone: initialTimezone,
      maxCapacity: initialCapacity,
    });
    setSelectedCity(null);
    setError("");
  }, [
    initialCapacity,
    initialCity,
    initialCountryCode,
    initialStateRegion,
    initialTimezone,
    open,
  ]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!draft.name.trim()) {
      setError("Venue name is required.");
      return;
    }

    try {
      const created = await onCreate({
        name: draft.name.trim(),
        type: draft.type,
        addressLine1: draft.addressLine1.trim() || undefined,
        description: draft.description.trim() || undefined,
        countryCode: draft.countryCode || undefined,
        stateRegion: draft.stateRegion || undefined,
        city: draft.city || undefined,
        timezone: draft.timezone || undefined,
        maxCapacity: parseOptionalNumber(draft.maxCapacity),
        latitude: parseOptionalNumber(draft.latitude),
        longitude: parseOptionalNumber(draft.longitude),
      });

      onCreated?.(created);
      onClose();
    } catch (createError) {
      setError(
        createError instanceof Error
          ? createError.message
          : "Failed to create venue.",
      );
    }
  }

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/45 px-4 py-6 backdrop-blur-sm">
      <div className="w-full max-w-4xl overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-[0_30px_100px_rgba(15,23,42,0.18)]">
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <h3 className="text-lg font-semibold tracking-[-0.03em] text-slate-950">
              Quick Create Venue
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Stand up a venue record without leaving the event editor, then
              apply its logistics immediately.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-2xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 px-6 py-6">
          <div className="grid gap-4 md:grid-cols-[1.1fr_0.9fr]">
            <div>
              <FieldLabel>Venue name</FieldLabel>
              <FieldInput
                value={draft.name}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, name: event.target.value }))
                }
                placeholder="Venue name"
              />
            </div>

            <div>
              <FieldLabel>Venue type</FieldLabel>
              <select
                value={draft.type}
                onChange={(event) =>
                  setDraft((prev) => ({
                    ...prev,
                    type: event.target.value as VenueType,
                  }))
                }
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100/60"
              >
                <option value="HALL">HALL</option>
                <option value="ARENA">ARENA</option>
                <option value="OUTDOOR">OUTDOOR</option>
                <option value="CLUB">CLUB</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <FieldLabel>Address line</FieldLabel>
              <FieldInput
                value={draft.addressLine1}
                onChange={(event) =>
                  setDraft((prev) => ({
                    ...prev,
                    addressLine1: event.target.value,
                  }))
                }
                placeholder="Street address"
              />
            </div>

            <div>
              <FieldLabel>Max capacity</FieldLabel>
              <FieldInput
                value={draft.maxCapacity}
                onChange={(event) =>
                  setDraft((prev) => ({
                    ...prev,
                    maxCapacity: event.target.value,
                  }))
                }
                placeholder="Optional capacity"
              />
            </div>
          </div>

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
              onChange={(value) =>
                setDraft((prev) => ({ ...prev, city: value }))
              }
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
            <TimezoneSelect
              value={draft.timezone}
              onChange={(value) =>
                setDraft((prev) => ({ ...prev, timezone: value }))
              }
              description="Scheduling timezone"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <FieldLabel>Latitude</FieldLabel>
              <FieldInput
                value={draft.latitude}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, latitude: event.target.value }))
                }
                placeholder="Optional latitude"
              />
            </div>

            <div>
              <FieldLabel>Longitude</FieldLabel>
              <FieldInput
                value={draft.longitude}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, longitude: event.target.value }))
                }
                placeholder="Optional longitude"
              />
            </div>
          </div>

          <div className="rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-4">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#6D28FF]">
                <Building2 className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-950">
                  Venue logistics preview
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {selectedCity?.name || draft.city || "City pending"} |{" "}
                  {draft.countryCode || "Country pending"} |{" "}
                  {draft.timezone || "Timezone pending"}
                </p>
              </div>
            </div>
          </div>

          <div>
            <FieldLabel>Description</FieldLabel>
            <FieldTextarea
              value={draft.description}
              onChange={(event) =>
                setDraft((prev) => ({
                  ...prev,
                  description: event.target.value,
                }))
              }
              rows={3}
              placeholder="Short venue operating note or description"
            />
          </div>

          {error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-[#6D28FF]/30 hover:text-[#6D28FF]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-full bg-[#6D28FF] px-5 py-3 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(109,40,255,0.20)] transition hover:bg-[#5b21d8] disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              {isLoading ? "Creating venue..." : "Create venue"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
