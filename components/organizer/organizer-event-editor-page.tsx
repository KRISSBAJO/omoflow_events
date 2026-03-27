"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentType,
  type FormEvent,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from "react";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Eye,
  Gamepad2,
  ImagePlus,
  Layers3,
  MapPinned,
  Mic2,
  MonitorPlay,
  Plus,
  Save,
  Send,
  Sparkles,
  Theater,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";

import {
  CitySelect,
  CountrySelect,
  CurrencySelect,
  StateSelect,
} from "@/components/geo/geo-selects";
import { LocationResolverCard } from "@/components/geo/location-resolver-card";
import { TimezoneSelect } from "@/components/geo/timezone-select";
import { TimezoneSuggestionCard } from "@/components/geo/timezone-suggestion-card";
import { OrganizerVenueQuickCreateModal } from "@/components/organizer/organizer-venue-quick-create-modal";
import { OrganizerShell } from "@/components/organizer/organizer-shell";
import { useEvents } from "@/hooks/use-events";
import { useGeo } from "@/hooks/use-geo";
import { useVenues } from "@/hooks/use-venues";
import type { CityRecord } from "@/types/geo";
import type {
  CreateEventSessionPayload,
  EventRecord,
  EventSessionRecord,
  EventVisibility,
  SeatingMode,
  UpdateEventSessionPayload,
} from "@/types/event";
import type { VenueRecord } from "@/types/venue";

type EditorMode = "create" | "edit";

type EventTemplateId =
  | "classic"
  | "theater"
  | "esports"
  | "festival"
  | "conference";

type StudioDraft = {
  templateId: EventTemplateId;
  title: string;
  summary: string;
  description: string;
  coverImageUrl: string;
  startDate: string;
  startTime: string;
  hasEnd: boolean;
  endDate: string;
  endTime: string;
  hasSalesWindow: boolean;
  salesStartDate: string;
  salesStartTime: string;
  salesEndDate: string;
  salesEndTime: string;
  isOnline: boolean;
  venueId: string;
  venueLabel: string;
  countryCode: string;
  stateCode: string;
  cityName: string;
  timezone: string;
  latitude: string;
  longitude: string;
  currency: string;
  visibility: EventVisibility;
  seatingMode: SeatingMode;
  tags: string;
  capacity: string;
};

type SessionDraft = {
  name: string;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  timezone: string;
  capacityOverride: string;
};

type ModalShellProps = {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
};

const EVENT_TEMPLATES: Array<{
  id: EventTemplateId;
  label: string;
  description: string;
  icon: ComponentType<{ className?: string }>;
  seatingMode: SeatingMode;
  visibility: EventVisibility;
  accent: string;
}> = [
  {
    id: "classic",
    label: "Classic Event",
    description: "Concerts, launches, mixers, and general public experiences.",
    icon: Mic2,
    seatingMode: "GENERAL_ADMISSION",
    visibility: "PUBLIC",
    accent: "from-[#f4eeff] to-[#eef6ff]",
  },
  {
    id: "theater",
    label: "Theater",
    description: "Reserved seating, auditorium layouts, timed arrival windows.",
    icon: Theater,
    seatingMode: "RESERVED_SEATING",
    visibility: "PUBLIC",
    accent: "from-[#fff4e8] to-[#fffaf3]",
  },
  {
    id: "esports",
    label: "Esports",
    description: "Arena-style experiences, hybrid fan flow, digital + venue presence.",
    icon: Gamepad2,
    seatingMode: "HYBRID",
    visibility: "PUBLIC",
    accent: "from-[#eef4ff] to-[#f4eeff]",
  },
  {
    id: "festival",
    label: "Festival",
    description: "Large-scale grounds, open access, flexible public discovery.",
    icon: Sparkles,
    seatingMode: "GENERAL_ADMISSION",
    visibility: "PUBLIC",
    accent: "from-[#eefcf5] to-[#f8fffb]",
  },
  {
    id: "conference",
    label: "Conference",
    description: "Professional sessions, timed programming, structured delivery.",
    icon: MonitorPlay,
    seatingMode: "HYBRID",
    visibility: "UNLISTED",
    accent: "from-[#f8f6ff] to-[#f4fbff]",
  },
];

const DEFAULT_DRAFT: StudioDraft = {
  templateId: "classic",
  title: "",
  summary: "",
  description: "",
  coverImageUrl: "",
  startDate: "",
  startTime: "",
  hasEnd: false,
  endDate: "",
  endTime: "",
  hasSalesWindow: false,
  salesStartDate: "",
  salesStartTime: "",
  salesEndDate: "",
  salesEndTime: "",
  isOnline: false,
  venueId: "",
  venueLabel: "",
  countryCode: "",
  stateCode: "",
  cityName: "",
  timezone: "",
  latitude: "",
  longitude: "",
  currency: "USD",
  visibility: "PUBLIC",
  seatingMode: "GENERAL_ADMISSION",
  tags: "",
  capacity: "",
};

const DEFAULT_SESSION_DRAFT: SessionDraft = {
  name: "",
  startDate: "",
  startTime: "",
  endDate: "",
  endTime: "",
  timezone: "",
  capacityOverride: "",
};

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function ModalShell({
  open,
  title,
  subtitle,
  onClose,
  children,
}: ModalShellProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/45 px-4 py-6 backdrop-blur-sm">
      <div className="w-full max-w-3xl overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-[0_30px_100px_rgba(15,23,42,0.18)]">
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <h3 className="text-lg font-semibold tracking-[-0.03em] text-slate-950">
              {title}
            </h3>
            {subtitle ? (
              <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
            ) : null}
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

        <div className="px-6 py-6">{children}</div>
      </div>
    </div>
  );
}

function combineDateTime(date: string, time: string) {
  if (!date || !time) return "";
  return new Date(`${date}T${time}`).toISOString();
}

function parseOptionalNumber(value: string) {
  if (!value.trim()) return undefined;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? undefined : parsed;
}

function splitIso(value?: string | null) {
  if (!value) return { date: "", time: "" };

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return { date: "", time: "" };

  return {
    date: parsed.toISOString().slice(0, 10),
    time: parsed.toISOString().slice(11, 16),
  };
}

function templateFromSeatingMode(seatingMode: SeatingMode): EventTemplateId {
  switch (seatingMode) {
    case "RESERVED_SEATING":
      return "theater";
    case "HYBRID":
      return "conference";
    default:
      return "classic";
  }
}

function toSessionDraft(
  session?: EventSessionRecord | null,
  fallbackTimezone?: string,
): SessionDraft {
  const startsAt = splitIso(session?.startsAt);
  const endsAt = splitIso(session?.endsAt);

  return {
    name: session?.name ?? "",
    startDate: startsAt.date,
    startTime: startsAt.time,
    endDate: endsAt.date,
    endTime: endsAt.time,
    timezone: session?.timezone ?? fallbackTimezone ?? "",
    capacityOverride:
      typeof session?.capacityOverride === "number"
        ? String(session.capacityOverride)
        : "",
  };
}

function metadataObject(value?: EventRecord["metadata"] | null) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }

  return value as Record<string, unknown>;
}

function venueLocationLabel(venue?: VenueRecord | null) {
  if (!venue) {
    return "No venue selected";
  }

  return [venue.city, venue.stateRegion, venue.countryCode]
    .filter(Boolean)
    .join(", ") || "Location pending";
}

function hydrateDraftFromEvent(event: EventRecord): StudioDraft {
  const metadata = metadataObject(event.metadata);
  const firstSession = event.sessions?.[0];
  const start = splitIso(firstSession?.startsAt);
  const end = splitIso(firstSession?.endsAt);
  const salesStart = splitIso(event.salesStartsAt);
  const salesEnd = splitIso(event.salesEndsAt);

  return {
    templateId: templateFromSeatingMode(event.seatingMode),
    title: event.title ?? "",
    summary: event.summary ?? "",
    description: event.description ?? "",
    coverImageUrl: event.coverImageUrl ?? "",
    startDate: start.date,
    startTime: start.time,
    hasEnd: Boolean(end.date && end.time),
    endDate: end.date,
    endTime: end.time,
    hasSalesWindow: Boolean(salesStart.date || salesEnd.date),
    salesStartDate: salesStart.date,
    salesStartTime: salesStart.time,
    salesEndDate: salesEnd.date,
    salesEndTime: salesEnd.time,
    isOnline: Boolean(event.isOnline),
    venueId:
      metadata && typeof metadata.venueId === "string" ? metadata.venueId : "",
    venueLabel:
      metadata && "venueLabel" in metadata
        ? String(metadata.venueLabel ?? "")
        : "",
    countryCode: event.countryCode ?? "",
    stateCode: event.stateCode ?? "",
    cityName: event.cityName ?? "",
    timezone: event.timezone ?? "",
    latitude:
      typeof event.latitude === "number" ? String(event.latitude) : "",
    longitude:
      typeof event.longitude === "number" ? String(event.longitude) : "",
    currency: event.currency ?? "USD",
    visibility: event.visibility ?? "PUBLIC",
    seatingMode: event.seatingMode ?? "GENERAL_ADMISSION",
    tags: Array.isArray(event.tags) ? event.tags.join(", ") : "",
    capacity:
      metadata &&
      "capacity" in metadata &&
      metadata.capacity != null
        ? String(metadata.capacity)
        : "",
  };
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

export function OrganizerEventEditorPage({
  mode,
  eventId,
}: {
  mode: EditorMode;
  eventId?: string;
}) {
  const router = useRouter();
  const {
    event,
    isLoading,
    error,
    loadEvent,
    createEvent,
    updateEvent,
    addSession,
    updateSession,
    removeSession,
    submitForReview,
    publishEvent,
  } = useEvents();

  const {
    resolvedLocation,
    isLoading: isGeoLoading,
    error: geoError,
    resolveLocation,
  } = useGeo();
  const {
    venues,
    isLoading: isVenueLoading,
    error: venueError,
    loadVenues,
    createVenue,
  } = useVenues();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [draft, setDraft] = useState<StudioDraft>(DEFAULT_DRAFT);
  const [selectedCity, setSelectedCity] = useState<CityRecord | null>(null);
  const [isVenueModalOpen, setIsVenueModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "sessions">("overview");
  const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [sessionDraft, setSessionDraft] = useState<SessionDraft>(DEFAULT_SESSION_DRAFT);
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [sessionMessage, setSessionMessage] = useState("");
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [resolver, setResolver] = useState({
    lat: "6.5244",
    lng: "3.3792",
  });

  useEffect(() => {
    void loadVenues({ pageSize: 100 }).catch(() => undefined);
  }, [loadVenues]);

  useEffect(() => {
    if (mode === "edit" && eventId) {
      void loadEvent(eventId);
    }
  }, [eventId, loadEvent, mode]);

  useEffect(() => {
    if (mode === "edit" && event) {
      setDraft(hydrateDraftFromEvent(event));
    }
  }, [event, mode]);

  const activeTemplate = useMemo(
    () => EVENT_TEMPLATES.find((item) => item.id === draft.templateId) ?? EVENT_TEMPLATES[0],
    [draft.templateId],
  );
  const selectedVenue = useMemo(
    () => venues.find((venue) => venue.id === draft.venueId) ?? null,
    [draft.venueId, venues],
  );

  const suggestedTimezone =
    (selectedCity?.timezone ?? resolvedLocation?.timezone ?? draft.timezone) || "";

  function updateDraft<K extends keyof StudioDraft>(key: K, value: StudioDraft[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  function handleTemplateSelect(templateId: EventTemplateId) {
    const template = EVENT_TEMPLATES.find((item) => item.id === templateId);
    if (!template) return;

    setDraft((prev) => ({
      ...prev,
      templateId,
      visibility: template.visibility,
      seatingMode: template.seatingMode,
    }));
  }

  async function handleCoverFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !uploadPreset) {
      setUploadError(
        "Set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET to enable cover uploads.",
      );
      return;
    }

    setUploadError("");
    setIsUploadingImage(true);

    try {
      const body = new FormData();
      body.append("file", file);
      body.append("upload_preset", uploadPreset);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: "POST", body },
      );

      if (!response.ok) {
        throw new Error("Cloudinary upload failed.");
      }

      const data = (await response.json()) as { secure_url?: string };

      if (!data.secure_url) {
        throw new Error("Cloudinary did not return a secure url.");
      }

      updateDraft("coverImageUrl", data.secure_url);
    } catch (uploadErr) {
      setUploadError(
        uploadErr instanceof Error ? uploadErr.message : "Failed to upload image.",
      );
    } finally {
      setIsUploadingImage(false);
    }
  }

  async function handleResolveLocation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError("");

    const lat = Number(resolver.lat);
    const lng = Number(resolver.lng);

    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      setSubmitError("Latitude and longitude must be valid numbers.");
      return;
    }

    try {
      await resolveLocation({ lat, lng });
    } catch (resolverError) {
      setSubmitError(
        resolverError instanceof Error
          ? resolverError.message
          : "Failed to resolve location.",
      );
    }
  }

  function applyResolvedLocation() {
    if (!resolvedLocation) return;

    setDraft((prev) => ({
      ...prev,
      countryCode: resolvedLocation.matchedCountryCode || prev.countryCode,
      stateCode: resolvedLocation.matchedStateCode || prev.stateCode,
      cityName: resolvedLocation.matchedCity || prev.cityName,
      timezone: resolvedLocation.timezone || prev.timezone,
      latitude: String(resolvedLocation.lat),
      longitude: String(resolvedLocation.lng),
    }));
  }

  function applyVenueDefaults(venue: VenueRecord) {
    setDraft((prev) => ({
      ...prev,
      isOnline: false,
      venueId: venue.id,
      venueLabel: venue.name,
      countryCode: venue.countryCode ?? prev.countryCode,
      stateCode: venue.stateRegion ?? prev.stateCode,
      cityName: venue.city ?? prev.cityName,
      timezone: venue.timezone ?? prev.timezone,
      latitude:
        typeof venue.latitude === "number"
          ? String(venue.latitude)
          : prev.latitude,
      longitude:
        typeof venue.longitude === "number"
          ? String(venue.longitude)
          : prev.longitude,
      capacity:
        typeof venue.maxCapacity === "number"
          ? String(venue.maxCapacity)
          : prev.capacity,
    }));
  }

  function handleVenueCreated(venue: VenueRecord) {
    applyVenueDefaults(venue);
    setSelectedCity(null);
    void loadVenues({ pageSize: 100 }).catch(() => undefined);
  }

  async function handleSubmit(eventForm: FormEvent<HTMLFormElement>) {
    eventForm.preventDefault();
    setSubmitError("");
    setSubmitSuccess("");

    if (!draft.title.trim()) {
      setSubmitError("Event title is required.");
      return;
    }

    if (!draft.startDate || !draft.startTime) {
      setSubmitError("Start date and start time are required.");
      return;
    }

    if (!draft.currency || !draft.timezone) {
      setSubmitError("Currency and timezone are required.");
      return;
    }

    if (draft.hasEnd && (!draft.endDate || !draft.endTime)) {
      setSubmitError("Add a full end date and end time or switch end scheduling off.");
      return;
    }

    if (
      draft.hasSalesWindow &&
      (!draft.salesStartDate ||
        !draft.salesStartTime ||
        !draft.salesEndDate ||
        !draft.salesEndTime)
    ) {
      setSubmitError(
        "Sales window requires complete start and end date/time values.",
      );
      return;
    }

    if (!draft.isOnline && !draft.venueId && !draft.venueLabel.trim()) {
      setSubmitError(
        "Select a venue, quick-create one, or provide a venue label for in-person events.",
      );
      return;
    }

    const startIso = combineDateTime(draft.startDate, draft.startTime);
    const endIso =
      draft.hasEnd && draft.endDate && draft.endTime
        ? combineDateTime(draft.endDate, draft.endTime)
        : "";
    const salesStartIso =
      draft.hasSalesWindow && draft.salesStartDate && draft.salesStartTime
        ? combineDateTime(draft.salesStartDate, draft.salesStartTime)
        : "";
    const salesEndIso =
      draft.hasSalesWindow && draft.salesEndDate && draft.salesEndTime
        ? combineDateTime(draft.salesEndDate, draft.salesEndTime)
        : "";
    const existingMetadata = metadataObject(event?.metadata);

    const payload = {
      title: draft.title.trim(),
      summary: draft.summary.trim() || undefined,
      description: draft.description.trim() || undefined,
      coverImageUrl: draft.coverImageUrl || undefined,
      visibility: draft.visibility,
      seatingMode: draft.seatingMode,
      currency: draft.currency,
      timezone: draft.timezone,
      isOnline: draft.isOnline,
      countryCode: draft.countryCode || undefined,
      stateCode: draft.stateCode || undefined,
      cityName: draft.cityName || undefined,
      latitude: parseOptionalNumber(draft.latitude),
      longitude: parseOptionalNumber(draft.longitude),
      salesStartsAt: draft.hasSalesWindow
        ? salesStartIso || undefined
        : mode === "edit"
          ? null
          : undefined,
      salesEndsAt: draft.hasSalesWindow
        ? salesEndIso || undefined
        : mode === "edit"
          ? null
          : undefined,
      tags: draft.tags
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      metadata: {
        ...(existingMetadata ?? {}),
        eventTemplateId: draft.templateId,
        venueId: draft.venueId || null,
        venueLabel:
          draft.venueLabel || selectedVenue?.name || (draft.isOnline ? "Online" : null),
        venueType: selectedVenue?.type ?? null,
        capacity: parseOptionalNumber(draft.capacity) ?? null,
      },
      ...(mode === "create"
        ? {
            sessions: [
              {
                name: `${draft.title.trim()} Main Session`,
                startsAt: startIso,
                endsAt:
                  endIso ||
                  new Date(
                    new Date(startIso).getTime() + 2 * 60 * 60 * 1000,
                  ).toISOString(),
                timezone: draft.timezone,
                capacityOverride: parseOptionalNumber(draft.capacity),
              },
            ],
          }
        : {}),
    };

    try {
      if (mode === "create") {
        const created = await createEvent(payload);
        router.push(`/organizerAccess/events/${created.id}/edit`);
      } else if (eventId) {
        await updateEvent(eventId, payload);
        await loadEvent(eventId);
        setSubmitSuccess("Event updated successfully.");
      }
    } catch (createErr) {
      setSubmitError(
        createErr instanceof Error ? createErr.message : "Failed to save event.",
      );
    }
  }

  function handleOpenSessionModal(session?: EventSessionRecord) {
    setEditingSessionId(session?.id ?? null);
    setSessionDraft(toSessionDraft(session, event?.timezone));
    setSessionMessage("");
    setIsSessionModalOpen(true);
  }

  async function handleSaveSession(eventForm: FormEvent<HTMLFormElement>) {
    eventForm.preventDefault();
    setSessionMessage("");

    if (!eventId || mode !== "edit" || !event) {
      setSessionMessage("Sessions can only be managed after the event exists.");
      return;
    }

    if (
      !sessionDraft.startDate ||
      !sessionDraft.startTime ||
      !sessionDraft.endDate ||
      !sessionDraft.endTime
    ) {
      setSessionMessage("Session start and end date/time are required.");
      return;
    }

    const startsAt = combineDateTime(sessionDraft.startDate, sessionDraft.startTime);
    const endsAt = combineDateTime(sessionDraft.endDate, sessionDraft.endTime);

    const basePayload = {
      name: sessionDraft.name.trim() || undefined,
      startsAt,
      endsAt,
      timezone: sessionDraft.timezone.trim() || event.timezone,
      capacityOverride: parseOptionalNumber(sessionDraft.capacityOverride),
    };

    try {
      if (editingSessionId) {
        const payload: UpdateEventSessionPayload = basePayload;
        await updateSession(eventId, editingSessionId, payload);
      } else {
        const payload: CreateEventSessionPayload = {
          ...basePayload,
          startsAt,
          endsAt,
        };
        await addSession(eventId, payload);
      }

      await loadEvent(eventId);
      setIsSessionModalOpen(false);
      setEditingSessionId(null);
      setSessionDraft(DEFAULT_SESSION_DRAFT);
      setSessionMessage("Session saved.");
    } catch (sessionError) {
      setSessionMessage(
        sessionError instanceof Error
          ? sessionError.message
          : "Failed to save session.",
      );
    }
  }

  async function handleDeleteSession(sessionId: string) {
    if (!eventId || mode !== "edit") return;

    try {
      await removeSession(eventId, sessionId);
      await loadEvent(eventId);
      setSessionMessage("Session removed.");
    } catch (sessionError) {
      setSessionMessage(
        sessionError instanceof Error
          ? sessionError.message
          : "Failed to remove session.",
      );
    }
  }

  async function handleSubmitForReview() {
    if (!eventId || mode !== "edit") return;

    try {
      await submitForReview(eventId);
      await loadEvent(eventId);
      setSubmitSuccess("Event submitted for review.");
    } catch (actionError) {
      setSubmitError(
        actionError instanceof Error
          ? actionError.message
          : "Failed to submit event for review.",
      );
    }
  }

  async function handlePublishEvent() {
    if (!eventId || mode !== "edit") return;

    try {
      await publishEvent(eventId);
      await loadEvent(eventId);
      setSubmitSuccess("Event published.");
    } catch (actionError) {
      setSubmitError(
        actionError instanceof Error
          ? actionError.message
          : "Failed to publish event.",
      );
    }
  }

  return (
    <OrganizerShell
      activeSection="events"
      title={mode === "create" ? "Create Event" : "Edit Event"}
      description={
        mode === "create"
          ? "Design a polished new event from a full-screen organizer studio."
          : "Refine event details, sessions, and publishing controls from a dedicated editor."
      }
    >
      <div className="space-y-6">
        {error || geoError || venueError || submitError || submitSuccess ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm">
            {submitSuccess || submitError || error || geoError || venueError}
          </div>
        ) : null}

        <section className="overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-[0_18px_50px_rgba(15,23,42,0.05)]">
          <div className="border-b border-slate-200 bg-[linear-gradient(135deg,#ffffff_0%,#f8f7ff_48%,#eef6ff_100%)] px-6 py-6">
            <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-600">
                  <Sparkles className="h-3.5 w-3.5 text-[#6D28FF]" />
                  {mode === "create" ? "Create Studio" : "Edit Studio"}
                </div>

                <h1 className="mt-4 text-3xl font-semibold tracking-[-0.05em] text-slate-950 md:text-4xl">
                  {mode === "create"
                    ? "Build a sharper, more professional event page"
                    : draft.title || "Edit your event with full control"}
                </h1>

                <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
                  Choose the right event archetype, shape its presentation, lock in the schedule,
                  and manage edit-ready sessions from a dedicated organizer workspace.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/organizerAccess/events"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-[#6D28FF]/30 hover:text-[#6D28FF]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Events
                </Link>

                {mode === "edit" ? (
                  <>
                    <button
                      type="button"
                      onClick={() => void handleSubmitForReview()}
                      className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-[#6D28FF]/30 hover:text-[#6D28FF]"
                    >
                      <Send className="h-4 w-4" />
                      Submit Review
                    </button>
                    <button
                      type="button"
                      onClick={() => void handlePublishEvent()}
                      className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-[#6D28FF]/30 hover:text-[#6D28FF]"
                    >
                      <Eye className="h-4 w-4" />
                      Publish
                    </button>
                  </>
                ) : null}
              </div>
            </div>
          </div>

          <div className="border-b border-slate-200 px-6 py-4">
            <div className="flex flex-wrap gap-3">
              {(["overview", "sessions"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={cx(
                    "rounded-full px-4 py-2.5 text-sm font-semibold transition",
                    activeTab === tab
                      ? "bg-[#6D28FF] text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
                  )}
                >
                  {tab === "overview" ? "Overview" : "Sessions"}
                </button>
              ))}
            </div>
          </div>

          {activeTab === "overview" ? (
            <form onSubmit={handleSubmit} className="grid gap-6 px-6 py-6 xl:grid-cols-[0.94fr_1.06fr]">
              <div className="space-y-5">
                <div className="overflow-hidden rounded-[30px] border border-slate-200 bg-[linear-gradient(180deg,#f8f7ff_0%,#f3f7ff_100%)]">
                  <div className="flex min-h-[280px] items-center justify-center p-6">
                    {draft.coverImageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={draft.coverImageUrl}
                        alt="Event cover preview"
                        className="h-full max-h-[320px] w-full rounded-[24px] object-cover shadow-[0_18px_40px_rgba(15,23,42,0.10)]"
                      />
                    ) : (
                      <div className="w-full rounded-[26px] border border-slate-200/80 bg-white/70 p-8 text-center">
                        <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-[24px] bg-[#F4EEFF] text-[#6D28FF]">
                          <ImagePlus className="h-7 w-7" />
                        </span>
                        <p className="mt-4 text-lg font-semibold text-slate-950">
                          Cover Preview
                        </p>
                        <p className="mt-2 text-sm leading-6 text-slate-500">
                          Upload a strong visual so the event looks premium across cards and detail views.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="border-t border-slate-200 bg-white px-5 py-5">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleCoverFileChange}
                      className="hidden"
                    />

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 shadow-sm transition hover:text-[#6D28FF]"
                    >
                      <UploadCloud className="h-4 w-4" />
                      {isUploadingImage ? "Uploading..." : "Upload Cover"}
                    </button>

                    {uploadError ? (
                      <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
                        {uploadError}
                      </div>
                    ) : null}
                  </div>
                </div>

                <div className="rounded-[30px] border border-slate-200 bg-white p-5 shadow-[0_12px_28px_rgba(15,23,42,0.05)]">
                  <div className="flex items-center gap-2">
                    <Layers3 className="h-4 w-4 text-[#6D28FF]" />
                    <p className="text-sm font-semibold text-slate-950">
                      Event Format
                    </p>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {EVENT_TEMPLATES.map((template) => {
                      const Icon = template.icon;

                      return (
                        <button
                          key={template.id}
                          type="button"
                          onClick={() => handleTemplateSelect(template.id)}
                          className={cx(
                            "rounded-[22px] border p-4 text-left transition",
                            draft.templateId === template.id
                              ? "border-[#6D28FF] bg-[#f4eeff]"
                              : "border-slate-200 bg-slate-50 hover:bg-white",
                          )}
                        >
                          <div className="flex items-start gap-3">
                            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#6D28FF]">
                              <Icon className="h-5 w-5" />
                            </span>
                            <div>
                              <p className="text-sm font-semibold text-slate-950">
                                {template.label}
                              </p>
                              <p className="mt-1 text-xs leading-5 text-slate-500">
                                {template.description}
                              </p>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <FieldInput
                    value={draft.title}
                    onChange={(e) => updateDraft("title", e.target.value)}
                    placeholder="Event Title"
                    className="border-none bg-transparent px-0 py-0 text-4xl font-semibold tracking-[-0.05em] text-slate-950 placeholder:text-slate-300 focus:ring-0"
                  />
                </div>

                <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_12px_28px_rgba(15,23,42,0.05)]">
                  <div className="grid gap-4 md:grid-cols-[0.8fr_1.2fr]">
                    <div className="text-sm font-semibold text-slate-700">Start</div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <FieldInput
                        type="date"
                        value={draft.startDate}
                        onChange={(e) => updateDraft("startDate", e.target.value)}
                      />
                      <FieldInput
                        type="time"
                        value={draft.startTime}
                        onChange={(e) => updateDraft("startTime", e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="mt-4 border-t border-slate-100 pt-4">
                    <div className="grid gap-4 md:grid-cols-[0.8fr_1.2fr]">
                      <div className="flex items-center gap-3 text-sm font-semibold text-slate-700">
                        End
                        <button
                          type="button"
                          onClick={() => updateDraft("hasEnd", !draft.hasEnd)}
                          className={cx(
                            "relative inline-flex h-7 w-12 rounded-full transition",
                            draft.hasEnd ? "bg-[#6D28FF]" : "bg-slate-200",
                          )}
                        >
                          <span
                            className={cx(
                              "absolute top-1 h-5 w-5 rounded-full bg-white transition",
                              draft.hasEnd ? "left-6" : "left-1",
                            )}
                          />
                        </button>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <FieldInput
                          type="date"
                          value={draft.endDate}
                          onChange={(e) => updateDraft("endDate", e.target.value)}
                          disabled={!draft.hasEnd}
                          className="disabled:opacity-50"
                        />
                        <FieldInput
                          type="time"
                          value={draft.endTime}
                          onChange={(e) => updateDraft("endTime", e.target.value)}
                          disabled={!draft.hasEnd}
                          className="disabled:opacity-50"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_12px_28px_rgba(15,23,42,0.05)]">
                  <div className="flex items-center gap-2">
                    <MapPinned className="h-4 w-4 text-[#6D28FF]" />
                    <p className="text-sm font-semibold text-slate-950">
                      Event Logistics
                    </p>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => updateDraft("isOnline", false)}
                      className={cx(
                        "rounded-[22px] border px-4 py-4 text-left transition",
                        !draft.isOnline
                          ? "border-[#6D28FF] bg-[#f4eeff]"
                          : "border-slate-200 bg-slate-50 hover:bg-white",
                      )}
                    >
                      <p className="text-sm font-semibold text-slate-950">
                        In-person / venue-led
                      </p>
                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Use a physical venue, regional timezone, and location-aware logistics.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          isOnline: true,
                          venueId: "",
                        }))
                      }
                      className={cx(
                        "rounded-[22px] border px-4 py-4 text-left transition",
                        draft.isOnline
                          ? "border-[#6D28FF] bg-[#f4eeff]"
                          : "border-slate-200 bg-slate-50 hover:bg-white",
                      )}
                    >
                      <p className="text-sm font-semibold text-slate-950">
                        Online / broadcast-led
                      </p>
                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Keep a platform or stream label while still controlling commerce and timezone.
                      </p>
                    </button>
                  </div>

                  <div className="mt-5 rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-4">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-950">
                          {draft.isOnline ? "Access / platform label" : "Venue selection"}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {draft.isOnline
                            ? "Name the stream platform, digital venue, or access experience."
                            : "Choose an existing venue or create one here and pull in its defaults."}
                        </p>
                      </div>

                      {!draft.isOnline ? (
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setIsVenueModalOpen(true)}
                            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-[#6D28FF]/30 hover:text-[#6D28FF]"
                          >
                            <Plus className="h-4 w-4" />
                            Quick create venue
                          </button>

                          {selectedVenue ? (
                            <button
                              type="button"
                              onClick={() => applyVenueDefaults(selectedVenue)}
                              className="inline-flex items-center gap-2 rounded-full bg-[#6D28FF] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5b21d8]"
                            >
                              <Clock3 className="h-4 w-4" />
                              Apply venue defaults
                            </button>
                          ) : null}
                        </div>
                      ) : null}
                    </div>

                    {!draft.isOnline ? (
                      <>
                        <select
                          value={draft.venueId}
                          onChange={(event) => {
                            const nextVenueId = event.target.value;
                            updateDraft("venueId", nextVenueId);

                            const venue =
                              venues.find((item) => item.id === nextVenueId) ?? null;

                            if (venue) {
                              updateDraft("venueLabel", venue.name);
                            }
                          }}
                          className="mt-4 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100/60"
                        >
                          <option value="">
                            {isVenueLoading ? "Loading venues..." : "Choose a venue"}
                          </option>
                          {venues.map((venue) => (
                            <option key={venue.id} value={venue.id}>
                              {venue.name} - {venueLocationLabel(venue)}
                            </option>
                          ))}
                        </select>

                        <FieldInput
                          value={draft.venueLabel}
                          onChange={(event) =>
                            updateDraft("venueLabel", event.target.value)
                          }
                          placeholder="Display label override (optional)"
                          className="mt-4"
                        />

                        {selectedVenue ? (
                          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                            <div className="rounded-2xl border border-slate-200 bg-white px-3 py-3">
                              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                                Venue
                              </p>
                              <p className="mt-2 text-sm font-semibold text-slate-950">
                                {selectedVenue.name}
                              </p>
                            </div>
                            <div className="rounded-2xl border border-slate-200 bg-white px-3 py-3">
                              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                                Location
                              </p>
                              <p className="mt-2 text-sm font-semibold text-slate-950">
                                {venueLocationLabel(selectedVenue)}
                              </p>
                            </div>
                            <div className="rounded-2xl border border-slate-200 bg-white px-3 py-3">
                              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                                Timezone
                              </p>
                              <p className="mt-2 text-sm font-semibold text-slate-950">
                                {selectedVenue.timezone || "Pending"}
                              </p>
                            </div>
                            <div className="rounded-2xl border border-slate-200 bg-white px-3 py-3">
                              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                                Capacity
                              </p>
                              <p className="mt-2 text-sm font-semibold text-slate-950">
                                {selectedVenue.maxCapacity ?? "Unset"}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-4 text-sm text-slate-500">
                            No venue is attached yet. Pick one from the portfolio or quick-create a new venue here.
                          </div>
                        )}
                      </>
                    ) : (
                      <FieldInput
                        value={draft.venueLabel}
                        onChange={(event) =>
                          updateDraft("venueLabel", event.target.value)
                        }
                        placeholder="Streaming platform, channel, or access label"
                        className="mt-4"
                      />
                    )}
                  </div>
                </div>

                <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_12px_28px_rgba(15,23,42,0.05)]">
                  <div className="flex items-center gap-2">
                    <CalendarClock className="h-4 w-4 text-[#6D28FF]" />
                    <p className="text-sm font-semibold text-slate-950">
                      Sales Window
                    </p>
                  </div>

                  <div className="mt-4 flex items-center gap-3 text-sm font-semibold text-slate-700">
                    Configure sales timing
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft("hasSalesWindow", !draft.hasSalesWindow)
                      }
                      className={cx(
                        "relative inline-flex h-7 w-12 rounded-full transition",
                        draft.hasSalesWindow ? "bg-[#6D28FF]" : "bg-slate-200",
                      )}
                    >
                      <span
                        className={cx(
                          "absolute top-1 h-5 w-5 rounded-full bg-white transition",
                          draft.hasSalesWindow ? "left-6" : "left-1",
                        )}
                      />
                    </button>
                  </div>

                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div className="grid gap-3">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                        Sales open
                      </p>
                      <FieldInput
                        type="date"
                        value={draft.salesStartDate}
                        onChange={(event) =>
                          updateDraft("salesStartDate", event.target.value)
                        }
                        disabled={!draft.hasSalesWindow}
                        className="disabled:opacity-50"
                      />
                      <FieldInput
                        type="time"
                        value={draft.salesStartTime}
                        onChange={(event) =>
                          updateDraft("salesStartTime", event.target.value)
                        }
                        disabled={!draft.hasSalesWindow}
                        className="disabled:opacity-50"
                      />
                    </div>

                    <div className="grid gap-3">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                        Sales close
                      </p>
                      <FieldInput
                        type="date"
                        value={draft.salesEndDate}
                        onChange={(event) =>
                          updateDraft("salesEndDate", event.target.value)
                        }
                        disabled={!draft.hasSalesWindow}
                        className="disabled:opacity-50"
                      />
                      <FieldInput
                        type="time"
                        value={draft.salesEndTime}
                        onChange={(event) =>
                          updateDraft("salesEndTime", event.target.value)
                        }
                        disabled={!draft.hasSalesWindow}
                        className="disabled:opacity-50"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                  <CountrySelect
                    value={draft.countryCode}
                    onChange={(value) => {
                      updateDraft("countryCode", value);
                      updateDraft("stateCode", "");
                      updateDraft("cityName", "");
                    }}
                  />
                  <StateSelect
                    countryCode={draft.countryCode}
                    value={draft.stateCode}
                    onChange={(value) => {
                      updateDraft("stateCode", value);
                      updateDraft("cityName", "");
                    }}
                  />
                  <CitySelect
                    countryCode={draft.countryCode}
                    stateCode={draft.stateCode}
                    value={draft.cityName}
                    onChange={(value) => updateDraft("cityName", value)}
                    onSelect={(city) => {
                      setSelectedCity(city);
                      updateDraft("cityName", city?.name ?? "");
                      if (city?.timezone) updateDraft("timezone", city.timezone);
                      if (typeof city?.latitude === "number") {
                        updateDraft("latitude", String(city.latitude));
                      }
                      if (typeof city?.longitude === "number") {
                        updateDraft("longitude", String(city.longitude));
                      }
                    }}
                  />
                  <CurrencySelect
                    value={draft.currency}
                    onChange={(value) => updateDraft("currency", value)}
                    description="Commercial currency"
                  />
                  <TimezoneSelect
                    value={draft.timezone}
                    onChange={(value) => updateDraft("timezone", value)}
                    description="Primary schedule timezone"
                  />
                </div>

                <FieldTextarea
                  value={draft.summary}
                  onChange={(e) => updateDraft("summary", e.target.value)}
                  placeholder="Short summary"
                  rows={2}
                />

                <FieldTextarea
                  value={draft.description}
                  onChange={(e) => updateDraft("description", e.target.value)}
                  placeholder="Full description"
                  rows={5}
                />

                <div className="grid gap-4 md:grid-cols-2">
                  <FieldInput
                    value={draft.capacity}
                    onChange={(e) => updateDraft("capacity", e.target.value)}
                    placeholder="Capacity"
                  />
                  <FieldInput
                    value={draft.tags}
                    onChange={(e) => updateDraft("tags", e.target.value)}
                    placeholder="Tags: music, premiere, vip"
                  />
                </div>

                <div className="grid gap-4 xl:grid-cols-2">
                  <TimezoneSuggestionCard
                    title="Suggested Timezone"
                    description="Carry the strongest geo signal into the event schedule."
                    timezone={suggestedTimezone}
                    countryCode={draft.countryCode || null}
                    stateLabel={draft.stateCode || null}
                    cityLabel={draft.cityName || null}
                    sourceLabel={
                      selectedCity?.timezone
                        ? "Selected city registry"
                        : resolvedLocation?.timezone
                          ? "Coordinate resolver"
                          : draft.timezone
                            ? "Current draft"
                            : null
                    }
                    onApply={
                      suggestedTimezone
                        ? () => updateDraft("timezone", suggestedTimezone)
                        : null
                    }
                    applyLabel="Use for event"
                  />

                  <LocationResolverCard
                    title="Geo Match"
                    description="Resolve coordinates to a real city and apply them to this event draft."
                    lat={resolver.lat}
                    lng={resolver.lng}
                    onLatChange={(value) =>
                      setResolver((prev) => ({ ...prev, lat: value }))
                    }
                    onLngChange={(value) =>
                      setResolver((prev) => ({ ...prev, lng: value }))
                    }
                    onSubmit={handleResolveLocation}
                    isLoading={isGeoLoading}
                    result={resolvedLocation}
                    actionLabel="Resolve and match"
                    onApplyResult={resolvedLocation ? applyResolvedLocation : null}
                    applyLabel="Apply to event"
                  />
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-950">Visibility</p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    {(["PUBLIC", "PRIVATE", "UNLISTED"] as EventVisibility[]).map(
                      (visibility) => (
                        <button
                          key={visibility}
                          type="button"
                          onClick={() => updateDraft("visibility", visibility)}
                          className={cx(
                            "rounded-[22px] border px-4 py-4 text-sm font-semibold transition",
                            draft.visibility === visibility
                              ? "border-[#6D28FF] bg-[#f4eeff] text-[#6D28FF]"
                              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
                          )}
                        >
                          <div className="flex items-center justify-center gap-2">
                            {draft.visibility === visibility ? (
                              <CheckCircle2 className="h-4 w-4" />
                            ) : null}
                            {visibility}
                          </div>
                        </button>
                      ),
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#4F8EF7] px-5 py-4 text-base font-semibold text-white shadow-[0_12px_30px_rgba(79,142,247,0.28)] transition hover:bg-[#3f7be0] disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  {isLoading
                    ? mode === "create"
                      ? "Creating Event..."
                      : "Saving Changes..."
                    : mode === "create"
                      ? "Create Event"
                      : "Save Changes"}
                </button>
              </div>
            </form>
          ) : (
            <div className="px-6 py-6">
              {mode === "create" ? (
                <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center text-sm text-slate-500">
                  Create the event first, then come back to manage sessions.
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-semibold tracking-[-0.03em] text-slate-950">
                        Event Sessions
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        Add, edit, and organize timed experiences for this event.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenSessionModal()}
                      className="inline-flex items-center gap-2 rounded-full bg-[#6D28FF] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5b21d8]"
                    >
                      <Plus className="h-4 w-4" />
                      Add Session
                    </button>
                  </div>

                  {sessionMessage ? (
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                      {sessionMessage}
                    </div>
                  ) : null}

                  {event?.sessions?.length ? (
                    <div className="grid gap-4">
                      {event.sessions.map((session) => (
                        <article
                          key={session.id}
                          className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm"
                        >
                          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                            <div>
                              <p className="text-base font-semibold text-slate-950">
                                {session.name || "Untitled session"}
                              </p>
                              <p className="mt-2 text-sm leading-6 text-slate-500">
                                {session.startsAt
                                  ? new Date(session.startsAt).toLocaleString()
                                  : "No start"}{" "}
                                to{" "}
                                {session.endsAt
                                  ? new Date(session.endsAt).toLocaleString()
                                  : "No end"}
                              </p>
                              <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
                                {session.timezone || event.timezone}
                              </p>
                            </div>

                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => handleOpenSessionModal(session)}
                                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-[#6D28FF]/30 hover:text-[#6D28FF]"
                              >
                                Edit
                              </button>

                              <button
                                type="button"
                                onClick={() => void handleDeleteSession(session.id)}
                                className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                              >
                                <Trash2 className="h-4 w-4" />
                                Delete
                              </button>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center text-sm text-slate-500">
                      No sessions yet. Add the first one to structure the event schedule.
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>

        <OrganizerVenueQuickCreateModal
          open={isVenueModalOpen}
          onClose={() => setIsVenueModalOpen(false)}
          onCreate={createVenue}
          onCreated={handleVenueCreated}
          isLoading={isVenueLoading}
          initialCountryCode={draft.countryCode}
          initialStateRegion={draft.stateCode}
          initialCity={draft.cityName}
          initialTimezone={draft.timezone}
          initialCapacity={draft.capacity}
        />

        <ModalShell
          open={isSessionModalOpen}
          title={editingSessionId ? "Edit Session" : "Add Session"}
          subtitle="Create a polished session schedule for this event."
          onClose={() => setIsSessionModalOpen(false)}
        >
          <form onSubmit={handleSaveSession} className="space-y-5">
            <div>
              <FieldLabel>Session name</FieldLabel>
              <FieldInput
                value={sessionDraft.name}
                onChange={(e) =>
                  setSessionDraft((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Session name"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <FieldLabel>Start date</FieldLabel>
                <FieldInput
                  type="date"
                  value={sessionDraft.startDate}
                  onChange={(e) =>
                    setSessionDraft((prev) => ({ ...prev, startDate: e.target.value }))
                  }
                />
              </div>
              <div>
                <FieldLabel>Start time</FieldLabel>
                <FieldInput
                  type="time"
                  value={sessionDraft.startTime}
                  onChange={(e) =>
                    setSessionDraft((prev) => ({ ...prev, startTime: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <FieldLabel>End date</FieldLabel>
                <FieldInput
                  type="date"
                  value={sessionDraft.endDate}
                  onChange={(e) =>
                    setSessionDraft((prev) => ({ ...prev, endDate: e.target.value }))
                  }
                />
              </div>
              <div>
                <FieldLabel>End time</FieldLabel>
                <FieldInput
                  type="time"
                  value={sessionDraft.endTime}
                  onChange={(e) =>
                    setSessionDraft((prev) => ({ ...prev, endTime: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <TimezoneSelect
                  value={sessionDraft.timezone}
                  onChange={(value) =>
                    setSessionDraft((prev) => ({ ...prev, timezone: value }))
                  }
                  description="Session scheduling timezone"
                />
              </div>
              <div>
                <FieldLabel>Capacity override</FieldLabel>
                <FieldInput
                  value={sessionDraft.capacityOverride}
                  onChange={(e) =>
                    setSessionDraft((prev) => ({
                      ...prev,
                      capacityOverride: e.target.value,
                    }))
                  }
                  placeholder="Optional"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#6D28FF] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#5b21d8] disabled:opacity-60"
            >
              <CalendarClock className="h-4 w-4" />
              {editingSessionId ? "Save Session" : "Create Session"}
            </button>
          </form>
        </ModalShell>
      </div>
    </OrganizerShell>
  );
}
