"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentType,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Eye,
  Gamepad2,
  ImagePlus,
  Layers3,
  MapPinned,
  Mic2,
  MonitorPlay,
  PencilLine,
  Plus,
  Percent,
  Receipt,
  Save,
  Sparkles,
  Send,
  Theater,
  Ticket,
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
import { OrganizerEventBookingsPanel } from "@/components/organizer/organizer-event-bookings-panel";
import { OrganizerEventSeatmapsPanel } from "@/components/organizer/organizer-event-seatmaps-panel";
import { LocationResolverCard } from "@/components/geo/location-resolver-card";
import { TimezoneSuggestionCard } from "@/components/geo/timezone-suggestion-card";
import { OrganizerShell } from "@/components/organizer/organizer-shell";
import {
  OrganizerMetricCard,
  OrganizerPanelCard,
  OrganizerSimpleNotice,
} from "@/components/organizer/organizer-ui";
import { useEvents } from "@/hooks/use-events";
import { useGeo } from "@/hooks/use-geo";
import { useTicketing } from "@/hooks/use-ticketing";
import type { CityRecord } from "@/types/geo";
import type {
  CreateEventSessionPayload,
  EventRecord,
  EventSessionRecord,
  EventVisibility,
  SeatingMode,
  UpdateEventSessionPayload,
} from "@/types/event";
import type {
  CreatePricingRulePayload,
  CreateTicketSectionAccessPayload,
  CreateTicketTypePayload,
  PricingRuleType,
  TicketTypeRecord,
  UpdateTicketTypePayload,
} from "@/types/ticketing";

const LOCAL_STORAGE_KEY = "omoshow.organizer.events.studio.v1";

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
  isOnline: boolean;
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

type LocalEventStudioRecord = {
  id: string;
  title: string;
  templateId: EventTemplateId;
  coverImageUrl?: string;
  visibility: EventVisibility;
  seatingMode: SeatingMode;
  timezone: string;
  currency: string;
  cityName?: string;
  startDate: string;
  startTime: string;
  status: "DRAFT" | "SYNCED";
  syncState: "local" | "synced";
  createdAt: string;
  seatMapEnabled: boolean;
  layoutMode: string;
};

type PersistedStudioState = {
  draft: StudioDraft | null;
  records: LocalEventStudioRecord[];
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
  size?: "default" | "wide";
};

type TicketTypeDraft = {
  code: string;
  name: string;
  description: string;
  status: string;
  inventoryMode: string;
  basePrice: string;
  currency: string;
  totalInventory: string;
  minPerOrder: string;
  maxPerOrder: string;
  maxPerUser: string;
  requiresSeatSelection: boolean;
  allowAutoAssign: boolean;
  isHidden: boolean;
  isTaxable: boolean;
};

type PricingRuleDraft = {
  ticketTypeId: string;
  sessionId: string;
  eventSectionConfigId: string;
  ruleType: PricingRuleType;
  value: string;
  currency: string;
  minQuantity: string;
  maxQuantity: string;
  priority: string;
  isActive: boolean;
};

type SectionAccessDraft = {
  ticketTypeId: string;
  eventVenueConfigId: string;
  eventSectionConfigId: string;
  priority: string;
  isActive: boolean;
  allowAutoAssign: boolean;
};

type PricePreviewDraft = {
  ticketTypeId: string;
  quantity: string;
  sessionId: string;
  eventSectionConfigId: string;
};

const EVENT_TEMPLATES: Array<{
  id: EventTemplateId;
  label: string;
  description: string;
  icon: ComponentType<{ className?: string }>;
  seatingMode: SeatingMode;
  seatMapEnabled: boolean;
  layoutMode: string;
  visibility: EventVisibility;
  accent: string;
}> = [
  {
    id: "classic",
    label: "Classic Event",
    description: "Concerts, launches, mixers, and simple experiences with a fast setup path.",
    icon: Mic2,
    seatingMode: "GENERAL_ADMISSION",
    seatMapEnabled: false,
    layoutMode: "Open floor / admission flow",
    visibility: "PUBLIC",
    accent: "from-[#f4eeff] to-[#eef6ff]",
  },
  {
    id: "theater",
    label: "Theater",
    description: "Reserved seating with layout-first planning, timed arrivals, and seat map readiness.",
    icon: Theater,
    seatingMode: "RESERVED_SEATING",
    seatMapEnabled: true,
    layoutMode: "Auditorium seating map",
    visibility: "PUBLIC",
    accent: "from-[#fff4e8] to-[#fffaf3]",
  },
  {
    id: "esports",
    label: "Esports",
    description: "Stage plus spectator seating, sections, livestream context, and layout-aware ticketing.",
    icon: Gamepad2,
    seatingMode: "HYBRID",
    seatMapEnabled: true,
    layoutMode: "Arena bowl / hybrid fan zones",
    visibility: "PUBLIC",
    accent: "from-[#eef4ff] to-[#f4eeff]",
  },
  {
    id: "festival",
    label: "Festival",
    description: "Large-scale grounds, admission-led ticketing, and flexible public discovery.",
    icon: Sparkles,
    seatingMode: "GENERAL_ADMISSION",
    seatMapEnabled: false,
    layoutMode: "Grounds / open access",
    visibility: "PUBLIC",
    accent: "from-[#eefcf5] to-[#f8fffb]",
  },
  {
    id: "conference",
    label: "Conference",
    description: "Talk-driven programming, structured sessions, and professional venue logistics.",
    icon: MonitorPlay,
    seatingMode: "HYBRID",
    seatMapEnabled: true,
    layoutMode: "Session rooms + premium sections",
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
  isOnline: false,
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

const DEFAULT_TICKET_TYPE_DRAFT: TicketTypeDraft = {
  code: "",
  name: "",
  description: "",
  status: "ACTIVE",
  inventoryMode: "GENERAL_ADMISSION",
  basePrice: "",
  currency: "USD",
  totalInventory: "",
  minPerOrder: "1",
  maxPerOrder: "",
  maxPerUser: "",
  requiresSeatSelection: false,
  allowAutoAssign: false,
  isHidden: false,
  isTaxable: true,
};

const DEFAULT_PRICING_RULE_DRAFT: PricingRuleDraft = {
  ticketTypeId: "",
  sessionId: "",
  eventSectionConfigId: "",
  ruleType: "AMOUNT_ADJUSTMENT",
  value: "",
  currency: "",
  minQuantity: "",
  maxQuantity: "",
  priority: "0",
  isActive: true,
};

const DEFAULT_SECTION_ACCESS_DRAFT: SectionAccessDraft = {
  ticketTypeId: "",
  eventVenueConfigId: "",
  eventSectionConfigId: "",
  priority: "0",
  isActive: true,
  allowAutoAssign: false,
};

const DEFAULT_PRICE_PREVIEW_DRAFT: PricePreviewDraft = {
  ticketTypeId: "",
  quantity: "1",
  sessionId: "",
  eventSectionConfigId: "",
};

const TICKET_TYPE_TOGGLE_FIELDS: Array<{
  key: keyof Pick<
    TicketTypeDraft,
    "requiresSeatSelection" | "allowAutoAssign" | "isHidden" | "isTaxable"
  >;
  label: string;
}> = [
  { key: "requiresSeatSelection", label: "Requires seat selection" },
  { key: "allowAutoAssign", label: "Allow auto assign" },
  { key: "isHidden", label: "Hidden from storefront" },
  { key: "isTaxable", label: "Taxable" },
];

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function ModalShell({
  open,
  title,
  subtitle,
  onClose,
  children,
  size = "default",
}: ModalShellProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/45 px-4 py-6 backdrop-blur-sm">
      <div
        className={cx(
          "w-full overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-[0_30px_100px_rgba(15,23,42,0.18)]",
          size === "wide" ? "max-w-7xl" : "max-w-2xl",
        )}
      >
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
  if (!date || !time) {
    return "";
  }

  return new Date(`${date}T${time}`).toISOString();
}

function parseOptionalNumber(value: string) {
  if (!value.trim()) {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isNaN(parsed) ? undefined : parsed;
}

function toLocalRecordFromRemote(
  event: EventRecord,
  templateId: EventTemplateId,
): LocalEventStudioRecord {
  const template = EVENT_TEMPLATES.find((item) => item.id === templateId);

  return {
    id: event.id,
    title: event.title,
    templateId,
    coverImageUrl: event.coverImageUrl ?? undefined,
    visibility: event.visibility,
    seatingMode: event.seatingMode,
    timezone: event.timezone,
    currency: event.currency,
    cityName: event.cityName ?? undefined,
    startDate:
      event.sessions?.[0]?.startsAt?.slice(0, 10) ??
      event.createdAt?.slice(0, 10) ??
      new Date().toISOString().slice(0, 10),
    startTime:
      event.sessions?.[0]?.startsAt
        ? new Date(event.sessions[0].startsAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })
        : "",
    status: "SYNCED",
    syncState: "synced",
    createdAt: event.createdAt ?? new Date().toISOString(),
    seatMapEnabled: template?.seatMapEnabled ?? false,
    layoutMode: template?.layoutMode ?? "Standard layout flow",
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

function seatMapLines(enabled: boolean) {
  if (!enabled) {
    return ["General admission floor", "Fast scan entry", "No seat assignment"];
  }

  return ["Reserved sections", "Seat map visible", "Layout-linked ticketing"];
}

function splitIso(value?: string | null) {
  if (!value) {
    return { date: "", time: "" };
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return { date: "", time: "" };
  }

  const date = parsed.toISOString().slice(0, 10);
  const time = parsed.toISOString().slice(11, 16);

  return { date, time };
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

export function OrganizerEventsPage() {
  const {
    events,
    event: activeEvent,
    isLoading,
    error,
    loadMyEvents,
    loadEvent,
    createEvent,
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
    ticketTypes,
    pricingRules,
    lastSectionAccess,
    lastPriceResult,
    isLoading: isTicketingLoading,
    error: ticketingError,
    loadTicketTypes,
    createTicketType,
    updateTicketType,
    loadPricingRules,
    createPricingRule,
    attachSection,
    computeEffectivePrice,
  } = useTicketing();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [isStudioModalOpen, setIsStudioModalOpen] = useState(false);
  const [draft, setDraft] = useState<StudioDraft>(DEFAULT_DRAFT);
  const [localRecords, setLocalRecords] = useState<LocalEventStudioRecord[]>([]);
  const [selectedCity, setSelectedCity] = useState<CityRecord | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<LocalEventStudioRecord | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [detailTab, setDetailTab] = useState<
    "overview" | "sessions" | "ticketing" | "seatmaps" | "bookings"
  >("overview");
  const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [sessionDraft, setSessionDraft] = useState<SessionDraft>(DEFAULT_SESSION_DRAFT);
  const [isTicketTypeModalOpen, setIsTicketTypeModalOpen] = useState(false);
  const [editingTicketType, setEditingTicketType] = useState<TicketTypeRecord | null>(null);
  const [ticketTypeDraft, setTicketTypeDraft] = useState<TicketTypeDraft>(DEFAULT_TICKET_TYPE_DRAFT);
  const [isPricingRuleModalOpen, setIsPricingRuleModalOpen] = useState(false);
  const [pricingRuleDraft, setPricingRuleDraft] = useState<PricingRuleDraft>(DEFAULT_PRICING_RULE_DRAFT);
  const [isSectionAccessModalOpen, setIsSectionAccessModalOpen] = useState(false);
  const [sectionAccessDraft, setSectionAccessDraft] = useState<SectionAccessDraft>(DEFAULT_SECTION_ACCESS_DRAFT);
  const [pricePreviewDraft, setPricePreviewDraft] = useState<PricePreviewDraft>(DEFAULT_PRICE_PREVIEW_DRAFT);
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [sessionMessage, setSessionMessage] = useState("");
  const [ticketingMessage, setTicketingMessage] = useState("");
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [resolver, setResolver] = useState({
    lat: "6.5244",
    lng: "3.3792",
  });

  useEffect(() => {
    void loadMyEvents({ pageSize: 20 }).catch(() => undefined);
  }, [loadMyEvents]);

  useEffect(() => {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);

    if (!raw) {
      return;
    }

    try {
      const parsed = JSON.parse(raw) as PersistedStudioState;
      setLocalRecords(parsed.records ?? []);
      if (parsed.draft) {
        setDraft(parsed.draft);
      }
    } catch {
      window.localStorage.removeItem(LOCAL_STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    const payload: PersistedStudioState = {
      draft,
      records: localRecords,
    };

    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(payload));
  }, [draft, localRecords]);

  const activeTemplate = useMemo(
    () => EVENT_TEMPLATES.find((item) => item.id === draft.templateId) ?? EVENT_TEMPLATES[0],
    [draft.templateId],
  );

  const remotePreviewRecords = useMemo(
    () =>
      events.map((event) =>
        toLocalRecordFromRemote(event, templateFromSeatingMode(event.seatingMode)),
      ),
    [events],
  );

  const allVisibleRecords = useMemo(() => {
    const merged = [...localRecords];

    remotePreviewRecords.forEach((remote) => {
      if (!merged.some((item) => item.id === remote.id)) {
        merged.push(remote);
      }
    });

    return merged.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [localRecords, remotePreviewRecords]);

  const publishedCount = allVisibleRecords.filter(
    (item) => item.visibility === "PUBLIC" && item.syncState === "synced",
  ).length;
  const draftCount = allVisibleRecords.filter((item) => item.status === "DRAFT").length;
  const seatMapCount = allVisibleRecords.filter((item) => item.seatMapEnabled).length;
  const onlineCount = allVisibleRecords.filter((item) => item.layoutMode.includes("hybrid")).length;
  const detailEvent =
    selectedRecord?.syncState === "synced" && activeEvent?.id === selectedRecord.id
      ? activeEvent
      : null;

  const suggestedTimezone =
    (selectedCity?.timezone ?? resolvedLocation?.timezone ?? draft.timezone) || "";

  function updateDraft<K extends keyof StudioDraft>(
    key: K,
    value: StudioDraft[K],
  ) {
    setDraft((prev) => ({
      ...prev,
      [key]: value,
    }));
  }

  async function handleTemplateSelect(templateId: EventTemplateId) {
    const template = EVENT_TEMPLATES.find((item) => item.id === templateId);

    if (!template) {
      return;
    }

    setDraft((prev) => ({
      ...prev,
      templateId,
      visibility: template.visibility,
      seatingMode: template.seatingMode,
    }));
    setSubmitError("");
    setSubmitSuccess("");
    setIsTemplateModalOpen(false);
    setIsStudioModalOpen(true);
  }

  async function handleCoverFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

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
        {
          method: "POST",
          body,
        },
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
    if (!resolvedLocation) {
      return;
    }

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

  async function handleCreateEvent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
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

    const startIso = combineDateTime(draft.startDate, draft.startTime);
    const endIso =
      draft.hasEnd && draft.endDate && draft.endTime
        ? combineDateTime(draft.endDate, draft.endTime)
        : "";

    const optimisticRecord: LocalEventStudioRecord = {
      id: `local-${Date.now()}`,
      title: draft.title.trim(),
      templateId: draft.templateId,
      coverImageUrl: draft.coverImageUrl || undefined,
      visibility: draft.visibility,
      seatingMode: draft.seatingMode,
      timezone: draft.timezone,
      currency: draft.currency,
      cityName: draft.cityName || undefined,
      startDate: draft.startDate,
      startTime: draft.startTime,
      status: "DRAFT",
      syncState: "local",
      createdAt: new Date().toISOString(),
      seatMapEnabled: activeTemplate.seatMapEnabled,
      layoutMode: activeTemplate.layoutMode,
    };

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
      tags: draft.tags
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      metadata: {
        eventTemplateId: draft.templateId,
        venueLabel: draft.venueLabel || null,
        capacity: parseOptionalNumber(draft.capacity) ?? null,
        seatMapEnabled: activeTemplate.seatMapEnabled,
        layoutMode: activeTemplate.layoutMode,
      },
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
    };

    setLocalRecords((prev) => [optimisticRecord, ...prev]);

    try {
      const created = await createEvent(payload);

      setLocalRecords((prev) => [
        toLocalRecordFromRemote(created, draft.templateId),
        ...prev.filter((item) => item.id !== optimisticRecord.id),
      ]);
      setSubmitSuccess("Event created and synced successfully.");
    } catch (createErr) {
      setSubmitSuccess("Event saved locally. Backend sync can happen when the API is ready.");
      setSubmitError(
        createErr instanceof Error ? createErr.message : "Backend sync failed.",
      );
    }

    setIsStudioModalOpen(false);
    setDraft({
      ...DEFAULT_DRAFT,
      templateId: draft.templateId,
      visibility: activeTemplate.visibility,
      seatingMode: activeTemplate.seatingMode,
      currency: draft.currency,
      timezone: draft.timezone,
      countryCode: draft.countryCode,
      stateCode: draft.stateCode,
      cityName: draft.cityName,
    });
  }

  async function handleOpenRecord(record: LocalEventStudioRecord) {
    setSelectedRecord(record);
    setDetailTab("overview");
    setSessionMessage("");
    setTicketingMessage("");
    setIsDetailModalOpen(true);

    if (record.syncState === "synced") {
      try {
        await loadEvent(record.id);
        await Promise.all([
          loadTicketTypes(record.id),
          loadPricingRules(record.id),
        ]);
      } catch {
        // hook error state already handles user-visible messaging
      }
    }
  }

  function handleOpenSessionModal(session?: EventSessionRecord) {
    setEditingSessionId(session?.id ?? null);
    setSessionDraft(toSessionDraft(session, detailEvent?.timezone));
    setSessionMessage("");
    setIsSessionModalOpen(true);
  }

  async function handleSaveSession(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSessionMessage("");

    if (!selectedRecord || selectedRecord.syncState !== "synced" || !detailEvent) {
      setSessionMessage("Sessions can only be managed after the event is synced.");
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
      timezone: sessionDraft.timezone.trim() || detailEvent.timezone,
      capacityOverride: parseOptionalNumber(sessionDraft.capacityOverride),
    };

    try {
      if (editingSessionId) {
        const payload: UpdateEventSessionPayload = basePayload;
        await updateSession(selectedRecord.id, editingSessionId, payload);
        setSessionMessage("Session updated successfully.");
      } else {
        const payload: CreateEventSessionPayload = {
          ...basePayload,
          startsAt,
          endsAt,
        };
        await addSession(selectedRecord.id, payload);
        setSessionMessage("Session created successfully.");
      }

      await loadEvent(selectedRecord.id);
      setIsSessionModalOpen(false);
      setEditingSessionId(null);
      setSessionDraft(DEFAULT_SESSION_DRAFT);
    } catch (sessionError) {
      setSessionMessage(
        sessionError instanceof Error
          ? sessionError.message
          : "Failed to save session.",
      );
    }
  }

  async function handleDeleteSession(sessionId: string) {
    if (!selectedRecord || selectedRecord.syncState !== "synced") {
      return;
    }

    try {
      await removeSession(selectedRecord.id, sessionId);
      await loadEvent(selectedRecord.id);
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
    if (!selectedRecord || selectedRecord.syncState !== "synced") {
      return;
    }

    try {
      await submitForReview(selectedRecord.id);
      await loadEvent(selectedRecord.id);
      await loadMyEvents({ pageSize: 20 });
      setSessionMessage("Event submitted for review.");
    } catch (actionError) {
      setSessionMessage(
        actionError instanceof Error
          ? actionError.message
          : "Failed to submit event for review.",
      );
    }
  }

  async function handlePublishEvent() {
    if (!selectedRecord || selectedRecord.syncState !== "synced") {
      return;
    }

    try {
      await publishEvent(selectedRecord.id);
      await loadEvent(selectedRecord.id);
      await loadMyEvents({ pageSize: 20 });
      setSessionMessage("Event published.");
    } catch (actionError) {
      setSessionMessage(
        actionError instanceof Error
          ? actionError.message
          : "Failed to publish event.",
      );
    }
  }

  function handleOpenTicketTypeModal(ticketType?: TicketTypeRecord) {
    setEditingTicketType(ticketType ?? null);
    setTicketTypeDraft(
      ticketType
        ? {
            code: ticketType.code,
            name: ticketType.name,
            description: ticketType.description ?? "",
            status: ticketType.status ?? "ACTIVE",
            inventoryMode: ticketType.inventoryMode ?? "GENERAL_ADMISSION",
            basePrice: String(ticketType.basePrice ?? ""),
            currency: ticketType.currency || detailEvent?.currency || "USD",
            totalInventory:
              typeof ticketType.totalInventory === "number"
                ? String(ticketType.totalInventory)
                : "",
            minPerOrder:
              typeof ticketType.minPerOrder === "number"
                ? String(ticketType.minPerOrder)
                : "1",
            maxPerOrder:
              typeof ticketType.maxPerOrder === "number"
                ? String(ticketType.maxPerOrder)
                : "",
            maxPerUser:
              typeof ticketType.maxPerUser === "number"
                ? String(ticketType.maxPerUser)
                : "",
            requiresSeatSelection: Boolean(ticketType.requiresSeatSelection),
            allowAutoAssign: Boolean(ticketType.allowAutoAssign),
            isHidden: Boolean(ticketType.isHidden),
            isTaxable: ticketType.isTaxable !== false,
          }
        : {
            ...DEFAULT_TICKET_TYPE_DRAFT,
            currency: detailEvent?.currency || "USD",
            inventoryMode:
              detailEvent?.seatingMode === "RESERVED_SEATING"
                ? "RESERVED_SEATING"
                : detailEvent?.seatingMode === "HYBRID"
                  ? "HYBRID"
                  : "GENERAL_ADMISSION",
            requiresSeatSelection: detailEvent?.seatingMode === "RESERVED_SEATING",
          },
    );
    setTicketingMessage("");
    setIsTicketTypeModalOpen(true);
  }

  async function handleSaveTicketType(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTicketingMessage("");

    if (!selectedRecord || selectedRecord.syncState !== "synced") {
      setTicketingMessage("Ticketing requires a synced event.");
      return;
    }

    if (!ticketTypeDraft.code.trim() || !ticketTypeDraft.name.trim() || !ticketTypeDraft.basePrice.trim()) {
      setTicketingMessage("Code, name, and base price are required.");
      return;
    }

    const payloadBase = {
      code: ticketTypeDraft.code.trim().toUpperCase(),
      name: ticketTypeDraft.name.trim(),
      description: ticketTypeDraft.description.trim() || undefined,
      status: ticketTypeDraft.status,
      inventoryMode: ticketTypeDraft.inventoryMode,
      basePrice: ticketTypeDraft.basePrice.trim(),
      currency: ticketTypeDraft.currency.trim() || detailEvent?.currency || "USD",
      totalInventory: parseOptionalNumber(ticketTypeDraft.totalInventory),
      minPerOrder: parseOptionalNumber(ticketTypeDraft.minPerOrder),
      maxPerOrder: parseOptionalNumber(ticketTypeDraft.maxPerOrder),
      maxPerUser: parseOptionalNumber(ticketTypeDraft.maxPerUser),
      requiresSeatSelection: ticketTypeDraft.requiresSeatSelection,
      allowAutoAssign: ticketTypeDraft.allowAutoAssign,
      isHidden: ticketTypeDraft.isHidden,
      isTaxable: ticketTypeDraft.isTaxable,
    };

    try {
      if (editingTicketType) {
        const payload: UpdateTicketTypePayload = payloadBase;
        await updateTicketType(editingTicketType.id, payload);
        setTicketingMessage("Ticket type updated.");
      } else {
        const payload: CreateTicketTypePayload = {
          ...payloadBase,
          basePrice: payloadBase.basePrice,
        };
        await createTicketType(selectedRecord.id, payload);
        setTicketingMessage("Ticket type created.");
      }

      await loadTicketTypes(selectedRecord.id);
      setIsTicketTypeModalOpen(false);
      setEditingTicketType(null);
      setTicketTypeDraft(DEFAULT_TICKET_TYPE_DRAFT);
    } catch (ticketError) {
      setTicketingMessage(
        ticketError instanceof Error ? ticketError.message : "Failed to save ticket type.",
      );
    }
  }

  function handleOpenPricingRuleModal() {
    setPricingRuleDraft({
      ...DEFAULT_PRICING_RULE_DRAFT,
      ticketTypeId: ticketTypes[0]?.id ?? "",
      sessionId: detailEvent?.sessions?.[0]?.id ?? "",
      currency: detailEvent?.currency || "USD",
    });
    setTicketingMessage("");
    setIsPricingRuleModalOpen(true);
  }

  async function handleSavePricingRule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTicketingMessage("");

    if (!selectedRecord || selectedRecord.syncState !== "synced") {
      setTicketingMessage("Pricing rules require a synced event.");
      return;
    }

    if (!pricingRuleDraft.ticketTypeId || !pricingRuleDraft.value.trim()) {
      setTicketingMessage("Ticket type and rule value are required.");
      return;
    }

    const payload: CreatePricingRulePayload = {
      ticketTypeId: pricingRuleDraft.ticketTypeId,
      sessionId: pricingRuleDraft.sessionId || undefined,
      eventSectionConfigId: pricingRuleDraft.eventSectionConfigId || undefined,
      ruleType: pricingRuleDraft.ruleType,
      value: pricingRuleDraft.value.trim(),
      currency: pricingRuleDraft.currency.trim() || undefined,
      minQuantity: parseOptionalNumber(pricingRuleDraft.minQuantity),
      maxQuantity: parseOptionalNumber(pricingRuleDraft.maxQuantity),
      priority: parseOptionalNumber(pricingRuleDraft.priority),
      isActive: pricingRuleDraft.isActive,
    };

    try {
      await createPricingRule(selectedRecord.id, payload);
      await loadPricingRules(selectedRecord.id);
      setIsPricingRuleModalOpen(false);
      setPricingRuleDraft(DEFAULT_PRICING_RULE_DRAFT);
      setTicketingMessage("Pricing rule created.");
    } catch (ruleError) {
      setTicketingMessage(
        ruleError instanceof Error ? ruleError.message : "Failed to create pricing rule.",
      );
    }
  }

  function handleOpenSectionAccessModal() {
    setSectionAccessDraft({
      ...DEFAULT_SECTION_ACCESS_DRAFT,
      ticketTypeId: ticketTypes[0]?.id ?? "",
    });
    setTicketingMessage("");
    setIsSectionAccessModalOpen(true);
  }

  async function handleSaveSectionAccess(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTicketingMessage("");

    if (!sectionAccessDraft.ticketTypeId || !sectionAccessDraft.eventVenueConfigId.trim() || !sectionAccessDraft.eventSectionConfigId.trim()) {
      setTicketingMessage("Ticket type, venue config id, and section config id are required.");
      return;
    }

    const payload: CreateTicketSectionAccessPayload = {
      ticketTypeId: sectionAccessDraft.ticketTypeId,
      eventVenueConfigId: sectionAccessDraft.eventVenueConfigId.trim(),
      eventSectionConfigId: sectionAccessDraft.eventSectionConfigId.trim(),
      priority: parseOptionalNumber(sectionAccessDraft.priority),
      isActive: sectionAccessDraft.isActive,
      allowAutoAssign: sectionAccessDraft.allowAutoAssign,
    };

    try {
      await attachSection(payload);
      setIsSectionAccessModalOpen(false);
      setSectionAccessDraft(DEFAULT_SECTION_ACCESS_DRAFT);
      setTicketingMessage("Section access mapping created.");
    } catch (accessError) {
      setTicketingMessage(
        accessError instanceof Error ? accessError.message : "Failed to attach section access.",
      );
    }
  }

  async function handleComputePrice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTicketingMessage("");

    if (!selectedRecord || selectedRecord.syncState !== "synced") {
      setTicketingMessage("Price preview requires a synced event.");
      return;
    }

    if (!pricePreviewDraft.ticketTypeId) {
      setTicketingMessage("Choose a ticket type for the price preview.");
      return;
    }

    try {
      await computeEffectivePrice(selectedRecord.id, {
        ticketTypeId: pricePreviewDraft.ticketTypeId,
        quantity: parseOptionalNumber(pricePreviewDraft.quantity) ?? 1,
        sessionId: pricePreviewDraft.sessionId || undefined,
        eventSectionConfigId: pricePreviewDraft.eventSectionConfigId || undefined,
      });
      setTicketingMessage("Effective price calculated.");
    } catch (priceError) {
      setTicketingMessage(
        priceError instanceof Error ? priceError.message : "Failed to calculate effective price.",
      );
    }
  }

  return (
    <OrganizerShell
      activeSection="events"
      title="Events"
      description="Create, preview, and stage new event experiences from a polished organizer event studio."
    >
      <div className="space-y-6">
        {error || geoError || submitError || submitSuccess ? (
          <OrganizerSimpleNotice
            title={submitSuccess ? "Event studio" : "Workspace notice"}
            text={submitSuccess || submitError || error || geoError}
          />
        ) : null}

        <section className="overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-[0_18px_50px_rgba(15,23,42,0.05)]">
          <div className="border-b border-slate-200 bg-[linear-gradient(135deg,#ffffff_0%,#f8f7ff_48%,#eef6ff_100%)] px-6 py-6">
            <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-600">
                  <Sparkles className="h-3.5 w-3.5 text-[#6D28FF]" />
                  Event Studio
                </div>
                <h2 className="mt-4 text-3xl font-semibold tracking-[-0.05em] text-slate-950">
                  Launch different event formats from one premium creation workflow
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
                  Choose an archetype, preview the experience before publishing,
                  persist your progress locally, and let reserved-seating formats
                  surface seat map and layout readiness from the start.
                </p>
              </div>

              <Link
                href="/organizerAccess/events/create"
                className="inline-flex items-center gap-2 rounded-full bg-[#6D28FF] px-5 py-3 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(109,40,255,0.22)] transition hover:bg-[#5b21d8]"
              >
                <Plus className="h-4 w-4" />
                Create Event
              </Link>
            </div>
          </div>

          <div className="grid gap-4 px-6 py-6 md:grid-cols-2 xl:grid-cols-4">
            <OrganizerMetricCard label="Published + synced" value={String(publishedCount)} />
            <OrganizerMetricCard label="Draft records" value={String(draftCount)} />
            <OrganizerMetricCard label="Seat-map events" value={String(seatMapCount)} />
            <OrganizerMetricCard label="Hybrid / digital-ready" value={String(onlineCount)} />
          </div>
        </section>

        <OrganizerPanelCard
          title="Event Portfolio"
          description="Freshly created records appear here immediately, whether they are locally staged or already synced to the backend."
        >
          {allVisibleRecords.length ? (
            <div className="grid gap-5 xl:grid-cols-2">
              {allVisibleRecords.map((record) => {
                const template = EVENT_TEMPLATES.find(
                  (item) => item.id === record.templateId,
                );
                const Icon = template?.icon ?? CalendarDays;

                return (
                  <article
                    key={record.id}
                    className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_12px_28px_rgba(15,23,42,0.05)]"
                  >
                    <div className="grid min-h-[240px] md:grid-cols-[0.92fr_1.08fr]">
                      <div className="relative overflow-hidden border-b border-slate-200 bg-[linear-gradient(135deg,#f8f6ff_0%,#f2f7ff_100%)] md:border-b-0 md:border-r">
                        {record.coverImageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={record.coverImageUrl}
                            alt={record.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full min-h-[220px] items-center justify-center p-6">
                            <div className="space-y-3 text-center">
                              <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-[24px] bg-white text-[#6D28FF] shadow-[0_12px_28px_rgba(15,23,42,0.08)]">
                                <Icon className="h-7 w-7" />
                              </span>
                              <p className="text-sm font-semibold text-slate-950">
                                {template?.label || "Event template"}
                              </p>
                              <p className="text-sm text-slate-500">
                                Cover preview ready once an image is uploaded.
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col px-5 py-5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-lg font-semibold tracking-[-0.03em] text-slate-950">
                              {record.title}
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                              {template?.label || "Event"} | {record.cityName || "Location pending"}
                            </p>
                          </div>
                          <span
                            className={cx(
                              "rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em]",
                              record.syncState === "synced"
                                ? "bg-emerald-50 text-emerald-600"
                                : "bg-amber-50 text-amber-600",
                            )}
                          >
                            {record.syncState === "synced" ? "Synced" : "Local draft"}
                          </span>
                        </div>

                        <div className="mt-5 grid gap-3 sm:grid-cols-2">
                          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                              Start
                            </p>
                            <p className="mt-2 text-sm font-semibold text-slate-950">
                              {record.startDate || "TBD"} {record.startTime}
                            </p>
                          </div>

                          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                              Commercial setup
                            </p>
                            <p className="mt-2 text-sm font-semibold text-slate-950">
                              {record.currency} | {record.visibility}
                            </p>
                          </div>
                        </div>

                        <div className="mt-5 rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-4">
                          <div className="flex items-center gap-2">
                            <Layers3 className="h-4 w-4 text-[#6D28FF]" />
                            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                              Layout signal
                            </p>
                          </div>
                          <p className="mt-2 text-sm font-semibold text-slate-950">
                            {record.layoutMode}
                          </p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            {seatMapLines(record.seatMapEnabled).map((line) => (
                              <span
                                key={line}
                                className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600"
                              >
                                {line}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="mt-5 flex flex-wrap gap-3">
                          <button
                            type="button"
                            onClick={() => void handleOpenRecord(record)}
                            className="inline-flex flex-1 items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-[#6D28FF]/30 hover:text-[#6D28FF]"
                          >
                            {record.syncState === "synced" ? "Manage Event" : "View Local Draft"}
                          </button>

                          {record.syncState === "synced" ? (
                            <Link
                              href={`/organizerAccess/events/${record.id}/edit`}
                              className="inline-flex items-center justify-center rounded-2xl bg-[#F4EEFF] px-4 py-3 text-sm font-semibold text-[#6D28FF] transition hover:bg-[#eadfff]"
                            >
                              Open Full Editor
                            </Link>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center text-sm text-slate-500">
              No events yet. Open the studio and create your first event format.
            </div>
          )}
        </OrganizerPanelCard>

        <ModalShell
          open={isTemplateModalOpen}
          title="Choose Event Format"
          subtitle="Start from an archetype so the studio can configure visibility, seating, and layout expectations for you."
          onClose={() => setIsTemplateModalOpen(false)}
          size="wide"
        >
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {EVENT_TEMPLATES.map((template) => {
              const Icon = template.icon;

              return (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => void handleTemplateSelect(template.id)}
                  className="overflow-hidden rounded-[28px] border border-slate-200 bg-white text-left transition hover:-translate-y-0.5 hover:shadow-[0_16px_40px_rgba(15,23,42,0.08)]"
                >
                  <div className={cx("h-28 bg-gradient-to-br", template.accent)}>
                    <div className="flex h-full items-center justify-between px-5">
                      <span className="inline-flex h-14 w-14 items-center justify-center rounded-[22px] bg-white text-[#6D28FF] shadow-[0_12px_28px_rgba(15,23,42,0.08)]">
                        <Icon className="h-6 w-6" />
                      </span>
                      {template.seatMapEnabled ? (
                        <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-700">
                          Seat map ready
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="space-y-4 px-5 py-5">
                    <div>
                      <p className="text-lg font-semibold tracking-[-0.03em] text-slate-950">
                        {template.label}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-slate-500">
                        {template.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
                        {template.seatingMode}
                      </span>
                      <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
                        {template.layoutMode}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </ModalShell>

        <ModalShell
          open={isStudioModalOpen}
          title="New Event"
          subtitle="Build the event, preview it live, and save it both to your backend workflow and local organizer studio memory."
          onClose={() => setIsStudioModalOpen(false)}
          size="wide"
        >
          <form onSubmit={handleCreateEvent} className="grid gap-6 xl:grid-cols-[0.94fr_1.06fr]">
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
                    <div className="w-full rounded-[26px] border border-slate-200/80 bg-white/70 p-8 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
                      <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-[24px] bg-[#F4EEFF] text-[#6D28FF]">
                        <ImagePlus className="h-7 w-7" />
                      </span>
                      <p className="mt-4 text-lg font-semibold text-slate-950">
                        Cover Preview
                      </p>
                      <p className="mt-2 text-sm leading-6 text-slate-500">
                        Upload a Cloudinary image for a polished event card and shareable visual identity.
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

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 shadow-sm transition hover:text-[#6D28FF]"
                    >
                      <UploadCloud className="h-4 w-4" />
                      {isUploadingImage ? "Uploading..." : "Upload Image"}
                    </button>

                    <button
                      type="button"
                      className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-400"
                    >
                      <Sparkles className="h-4 w-4" />
                      Generate with AI
                    </button>
                  </div>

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
                    Layout and Ticketing Preview
                  </p>
                </div>

                <div className="mt-4 rounded-[26px] border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-950">
                        {activeTemplate.label}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {activeTemplate.layoutMode}
                      </p>
                    </div>
                    <span
                      className={cx(
                        "rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em]",
                        activeTemplate.seatMapEnabled
                          ? "bg-[#F4EEFF] text-[#6D28FF]"
                          : "bg-slate-200 text-slate-700",
                      )}
                    >
                      {activeTemplate.seatMapEnabled ? "Seat map visible" : "No seat map"}
                    </span>
                  </div>

                  <div className="mt-5 grid gap-2">
                    {seatMapLines(activeTemplate.seatMapEnabled).map((line, index) => (
                      <div
                        key={line}
                        className={cx(
                          "rounded-2xl px-4 py-3 text-sm font-medium",
                          index === 0
                            ? "bg-white text-slate-900"
                            : "bg-white/80 text-slate-600",
                        )}
                      >
                        {line}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <input
                  value={draft.title}
                  onChange={(e) => updateDraft("title", e.target.value)}
                  placeholder="Event Title"
                  className="w-full border-none bg-transparent px-0 py-0 text-4xl font-semibold tracking-[-0.05em] text-slate-950 outline-none placeholder:text-slate-300"
                />
              </div>

              <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_12px_28px_rgba(15,23,42,0.05)]">
                <div className="grid gap-4 md:grid-cols-[0.8fr_1.2fr]">
                  <div className="text-sm font-semibold text-slate-700">Start</div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      type="date"
                      value={draft.startDate}
                      onChange={(e) => updateDraft("startDate", e.target.value)}
                      className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold outline-none transition focus:border-[#6D28FF]"
                    />
                    <input
                      type="time"
                      value={draft.startTime}
                      onChange={(e) => updateDraft("startTime", e.target.value)}
                      className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold outline-none transition focus:border-[#6D28FF]"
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
                      <input
                        type="date"
                        value={draft.endDate}
                        onChange={(e) => updateDraft("endDate", e.target.value)}
                        disabled={!draft.hasEnd}
                        className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold outline-none transition focus:border-[#6D28FF] disabled:opacity-50"
                      />
                      <input
                        type="time"
                        value={draft.endTime}
                        onChange={(e) => updateDraft("endTime", e.target.value)}
                        disabled={!draft.hasEnd}
                        className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold outline-none transition focus:border-[#6D28FF] disabled:opacity-50"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="flex w-full items-center justify-center gap-2 rounded-[22px] border border-slate-200 bg-slate-50 px-5 py-4 text-sm font-semibold text-slate-900"
              >
                <MapPinned className="h-4 w-4" />
                Event Location
              </button>

              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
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
                    if (city?.timezone) {
                      updateDraft("timezone", city.timezone);
                    }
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
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <input
                  value={draft.venueLabel}
                  onChange={(e) => updateDraft("venueLabel", e.target.value)}
                  placeholder="Venue or platform label"
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
                />
                <input
                  value={draft.timezone}
                  onChange={(e) => updateDraft("timezone", e.target.value)}
                  placeholder="Timezone"
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
                />
              </div>

              <button
                type="button"
                className="flex w-full items-center justify-center gap-2 rounded-[22px] border border-slate-200 bg-slate-50 px-5 py-4 text-sm font-semibold text-slate-900"
              >
                <Ticket className="h-4 w-4" />
                Admission Tickets
              </button>

              <textarea
                value={draft.summary}
                onChange={(e) => updateDraft("summary", e.target.value)}
                placeholder="Short summary"
                rows={2}
                className="w-full rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4 text-sm outline-none transition focus:border-[#6D28FF]"
              />

              <textarea
                value={draft.description}
                onChange={(e) => updateDraft("description", e.target.value)}
                placeholder="Description"
                rows={4}
                className="w-full rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4 text-sm outline-none transition focus:border-[#6D28FF]"
              />

              <div className="grid gap-4 md:grid-cols-2">
                <input
                  value={draft.capacity}
                  onChange={(e) => updateDraft("capacity", e.target.value)}
                  placeholder="Capacity"
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
                />
                <input
                  value={draft.tags}
                  onChange={(e) => updateDraft("tags", e.target.value)}
                  placeholder="Tags: music, premiere, vip"
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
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
                {isLoading ? "Saving Event..." : "Create Event"}
              </button>
            </div>
          </form>
        </ModalShell>

        <ModalShell
          open={isDetailModalOpen}
          title={selectedRecord?.title || "Event Control"}
          subtitle="Manage overview, sessions, and readiness for the selected event."
          onClose={() => setIsDetailModalOpen(false)}
          size="wide"
        >
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              {(["overview", "sessions", "ticketing", "seatmaps", "bookings"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setDetailTab(tab)}
                  className={cx(
                    "rounded-full px-4 py-2.5 text-sm font-semibold transition",
                    detailTab === tab
                      ? "bg-[#6D28FF] text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
                  )}
                >
                  {tab === "overview"
                    ? "Overview"
                    : tab === "sessions"
                      ? "Sessions"
                      : tab === "ticketing"
                        ? "Ticketing"
                        : tab === "seatmaps"
                          ? "Seatmaps"
                          : "Bookings"}
                </button>
              ))}

              {selectedRecord?.syncState === "synced" ? (
                <>
                  <button
                    type="button"
                    onClick={() => void handleSubmitForReview()}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-[#6D28FF]/30 hover:text-[#6D28FF]"
                  >
                    <Send className="h-4 w-4" />
                    Submit for Review
                  </button>
                  <button
                    type="button"
                    onClick={() => void handlePublishEvent()}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-[#6D28FF]/30 hover:text-[#6D28FF]"
                  >
                    <Eye className="h-4 w-4" />
                    Publish
                  </button>
                </>
              ) : null}
            </div>

            {sessionMessage ? (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                {sessionMessage}
              </div>
            ) : null}

            {detailTab === "overview" ? (
              <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
                <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-[linear-gradient(180deg,#f8f7ff_0%,#f3f7ff_100%)]">
                  <div className="flex min-h-[260px] items-center justify-center p-6">
                    {selectedRecord?.coverImageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={selectedRecord.coverImageUrl}
                        alt={selectedRecord.title}
                        className="h-full max-h-[320px] w-full rounded-[24px] object-cover"
                      />
                    ) : (
                      <div className="space-y-3 text-center">
                        <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-[24px] bg-white text-[#6D28FF] shadow-[0_12px_28px_rgba(15,23,42,0.08)]">
                          <CalendarDays className="h-7 w-7" />
                        </span>
                        <p className="text-sm font-semibold text-slate-950">
                          Preview surface
                        </p>
                        <p className="text-sm text-slate-500">
                          Cover art appears here when available.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Status
                    </p>
                    <p className="mt-2 text-sm font-semibold text-slate-950">
                      {detailEvent?.status || selectedRecord?.status || "Draft"}
                    </p>
                  </div>
                  <div className="rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Visibility
                    </p>
                    <p className="mt-2 text-sm font-semibold text-slate-950">
                      {detailEvent?.visibility || selectedRecord?.visibility || "PUBLIC"}
                    </p>
                  </div>
                  <div className="rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Seating mode
                    </p>
                    <p className="mt-2 text-sm font-semibold text-slate-950">
                      {detailEvent?.seatingMode || selectedRecord?.seatingMode || "GENERAL_ADMISSION"}
                    </p>
                  </div>
                  <div className="rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Sessions
                    </p>
                    <p className="mt-2 text-sm font-semibold text-slate-950">
                      {detailEvent?.sessions?.length ?? 0}
                    </p>
                  </div>
                  <div className="rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-4 md:col-span-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Operational summary
                    </p>
                    <p className="mt-2 text-sm text-slate-700">
                      {detailEvent?.summary ||
                        detailEvent?.description ||
                        "This event is ready for session management, ticketing, and next-stage publishing actions."}
                    </p>
                  </div>
                </div>
              </div>
            ) : detailTab === "sessions" ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-base font-semibold text-slate-950">
                      Session schedule
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Create timed sessions and refine publish readiness.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleOpenSessionModal()}
                    disabled={selectedRecord?.syncState !== "synced"}
                    className="inline-flex items-center gap-2 rounded-2xl bg-[#6D28FF] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#5b21d8] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Plus className="h-4 w-4" />
                    Add session
                  </button>
                </div>

                {selectedRecord?.syncState !== "synced" ? (
                  <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
                    Sync this event first before managing sessions.
                  </div>
                ) : detailEvent?.sessions?.length ? (
                  <div className="space-y-3">
                    {detailEvent.sessions.map((session) => (
                      <div
                        key={session.id}
                        className="rounded-[24px] border border-slate-200 bg-white px-4 py-4 shadow-[0_10px_24px_rgba(15,23,42,0.04)]"
                      >
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                          <div>
                            <p className="text-sm font-semibold text-slate-950">
                              {session.name || "Main session"}
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                              {new Date(session.startsAt).toLocaleString()} to{" "}
                              {new Date(session.endsAt).toLocaleString()}
                            </p>
                            <p className="mt-1 text-xs uppercase tracking-[0.14em] text-slate-500">
                              {session.timezone || detailEvent.timezone}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => handleOpenSessionModal(session)}
                              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-[#6D28FF]/30 hover:text-[#6D28FF]"
                            >
                              <PencilLine className="h-4 w-4" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDeleteSession(session.id)}
                              className="inline-flex items-center gap-2 rounded-2xl border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
                    No sessions yet. Add the first session to make this event publishable.
                  </div>
                )}
              </div>
            ) : detailTab === "ticketing" ? (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-base font-semibold text-slate-950">
                      Ticketing engine
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Configure ticket types, dynamic pricing, section access, and price previews.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenTicketTypeModal()}
                      disabled={selectedRecord?.syncState !== "synced"}
                      className="inline-flex items-center gap-2 rounded-2xl bg-[#6D28FF] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#5b21d8] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Plus className="h-4 w-4" />
                      Ticket Type
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenPricingRuleModal}
                      disabled={selectedRecord?.syncState !== "synced"}
                      className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-[#6D28FF]/30 hover:text-[#6D28FF] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Percent className="h-4 w-4" />
                      Pricing Rule
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenSectionAccessModal}
                      disabled={selectedRecord?.syncState !== "synced"}
                      className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-[#6D28FF]/30 hover:text-[#6D28FF] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Layers3 className="h-4 w-4" />
                      Section Access
                    </button>
                  </div>
                </div>

                {ticketingMessage || ticketingError ? (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                    {ticketingMessage || ticketingError}
                  </div>
                ) : null}

                <div className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
                  <div className="space-y-5">
                    <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_10px_24px_rgba(15,23,42,0.04)]">
                      <div className="flex items-center gap-2">
                        <Ticket className="h-4 w-4 text-[#6D28FF]" />
                        <p className="text-sm font-semibold text-slate-950">
                          Ticket Types
                        </p>
                      </div>

                      <div className="mt-4 space-y-3">
                        {ticketTypes.length ? (
                          ticketTypes.map((ticketType) => (
                            <div
                              key={ticketType.id}
                              className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4"
                            >
                              <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                                <div>
                                  <p className="text-sm font-semibold text-slate-950">
                                    {ticketType.name}
                                  </p>
                                  <p className="mt-1 text-sm text-slate-500">
                                    {ticketType.code} | {ticketType.currency} {ticketType.basePrice}
                                  </p>
                                  <p className="mt-1 text-xs uppercase tracking-[0.14em] text-slate-500">
                                    {ticketType.inventoryMode || "GENERAL_ADMISSION"}
                                  </p>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleOpenTicketTypeModal(ticketType)}
                                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-[#6D28FF]/30 hover:text-[#6D28FF]"
                                >
                                  <PencilLine className="h-4 w-4" />
                                  Edit
                                </button>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
                            No ticket types yet. Create the commercial inventory for this event.
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_10px_24px_rgba(15,23,42,0.04)]">
                      <div className="flex items-center gap-2">
                        <Receipt className="h-4 w-4 text-[#6D28FF]" />
                        <p className="text-sm font-semibold text-slate-950">
                          Pricing Rules
                        </p>
                      </div>

                      <div className="mt-4 space-y-3">
                        {pricingRules.length ? (
                          pricingRules.map((rule) => (
                            <div
                              key={rule.id}
                              className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4"
                            >
                              <p className="text-sm font-semibold text-slate-950">
                                {rule.ruleType}
                              </p>
                              <p className="mt-1 text-sm text-slate-500">
                                Value: {rule.value} {rule.currency || detailEvent?.currency || ""}
                              </p>
                              <p className="mt-1 text-xs uppercase tracking-[0.14em] text-slate-500">
                                Ticket: {ticketTypes.find((item) => item.id === rule.ticketTypeId)?.name || rule.ticketTypeId}
                              </p>
                            </div>
                          ))
                        ) : (
                          <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
                            No pricing rules yet. Add one to model discounts, surcharges, or price overrides.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_10px_24px_rgba(15,23,42,0.04)]">
                      <div className="flex items-center gap-2">
                        <Layers3 className="h-4 w-4 text-[#6D28FF]" />
                        <p className="text-sm font-semibold text-slate-950">
                          Last Section Mapping
                        </p>
                      </div>

                      {lastSectionAccess ? (
                        <div className="mt-4 rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4">
                          <p className="text-sm font-semibold text-slate-950">
                            Ticket type: {ticketTypes.find((item) => item.id === lastSectionAccess.ticketTypeId)?.name || lastSectionAccess.ticketTypeId}
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            Venue config: {lastSectionAccess.eventVenueConfigId}
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            Section config: {lastSectionAccess.eventSectionConfigId}
                          </p>
                        </div>
                      ) : (
                        <div className="mt-4 rounded-[24px] border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
                          No section access mapping created in this session yet.
                        </div>
                      )}
                    </div>

                    <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_10px_24px_rgba(15,23,42,0.04)]">
                      <div className="flex items-center gap-2">
                        <Receipt className="h-4 w-4 text-[#6D28FF]" />
                        <p className="text-sm font-semibold text-slate-950">
                          Effective Price Preview
                        </p>
                      </div>

                      <form onSubmit={handleComputePrice} className="mt-4 space-y-4">
                        <select
                          value={pricePreviewDraft.ticketTypeId}
                          onChange={(e) =>
                            setPricePreviewDraft((prev) => ({
                              ...prev,
                              ticketTypeId: e.target.value,
                            }))
                          }
                          className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
                        >
                          <option value="">Select ticket type</option>
                          {ticketTypes.map((ticketType) => (
                            <option key={ticketType.id} value={ticketType.id}>
                              {ticketType.name}
                            </option>
                          ))}
                        </select>

                        <div className="grid gap-4 md:grid-cols-2">
                          <input
                            value={pricePreviewDraft.quantity}
                            onChange={(e) =>
                              setPricePreviewDraft((prev) => ({
                                ...prev,
                                quantity: e.target.value,
                              }))
                            }
                            placeholder="Quantity"
                            className="rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
                          />
                          <select
                            value={pricePreviewDraft.sessionId}
                            onChange={(e) =>
                              setPricePreviewDraft((prev) => ({
                                ...prev,
                                sessionId: e.target.value,
                              }))
                            }
                            className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
                          >
                            <option value="">Any session</option>
                            {detailEvent?.sessions?.map((session) => (
                              <option key={session.id} value={session.id}>
                                {session.name || "Main session"}
                              </option>
                            ))}
                          </select>
                        </div>

                        <input
                          value={pricePreviewDraft.eventSectionConfigId}
                          onChange={(e) =>
                            setPricePreviewDraft((prev) => ({
                              ...prev,
                              eventSectionConfigId: e.target.value,
                            }))
                          }
                          placeholder="Optional section config id"
                          className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
                        />

                        <button
                          type="submit"
                          disabled={isTicketingLoading || selectedRecord?.syncState !== "synced"}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#6D28FF] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#5b21d8] disabled:opacity-50"
                        >
                          <Receipt className="h-4 w-4" />
                          Calculate Price
                        </button>
                      </form>

                      {lastPriceResult ? (
                        <div className="mt-4 rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4">
                          <p className="text-sm font-semibold text-slate-950">
                            Unit price: {lastPriceResult.currency} {lastPriceResult.unitPrice}
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            Quantity: {lastPriceResult.quantity}
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            Total: {lastPriceResult.currency} {lastPriceResult.total}
                          </p>
                          <p className="mt-1 text-xs uppercase tracking-[0.14em] text-slate-500">
                            Applied rule: {lastPriceResult.appliedRuleId || "None"}
                          </p>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            ) : detailTab === "seatmaps" ? (
              <OrganizerEventSeatmapsPanel
                eventId={selectedRecord?.syncState === "synced" ? selectedRecord.id : undefined}
                sessions={detailEvent?.sessions ?? []}
                seatingMode={detailEvent?.seatingMode || selectedRecord?.seatingMode}
                synced={selectedRecord?.syncState === "synced"}
              />
            ) : (
              <OrganizerEventBookingsPanel
                eventId={selectedRecord?.syncState === "synced" ? selectedRecord.id : undefined}
                sessions={detailEvent?.sessions ?? []}
                synced={selectedRecord?.syncState === "synced"}
              />
            )}
          </div>
        </ModalShell>

        <ModalShell
          open={isSessionModalOpen}
          title={editingSessionId ? "Edit Session" : "Add Session"}
          subtitle="Define the operational schedule for this event."
          onClose={() => setIsSessionModalOpen(false)}
        >
          <form onSubmit={handleSaveSession} className="space-y-4">
            <input
              value={sessionDraft.name}
              onChange={(e) =>
                setSessionDraft((prev) => ({ ...prev, name: e.target.value }))
              }
              placeholder="Session name"
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
            />

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-3 rounded-[24px] border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <CalendarClock className="h-4 w-4 text-[#6D28FF]" />
                  Session start
                </div>
                <input
                  type="date"
                  value={sessionDraft.startDate}
                  onChange={(e) =>
                    setSessionDraft((prev) => ({ ...prev, startDate: e.target.value }))
                  }
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
                />
                <input
                  type="time"
                  value={sessionDraft.startTime}
                  onChange={(e) =>
                    setSessionDraft((prev) => ({ ...prev, startTime: e.target.value }))
                  }
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
                />
              </div>

              <div className="space-y-3 rounded-[24px] border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <CalendarClock className="h-4 w-4 text-[#6D28FF]" />
                  Session end
                </div>
                <input
                  type="date"
                  value={sessionDraft.endDate}
                  onChange={(e) =>
                    setSessionDraft((prev) => ({ ...prev, endDate: e.target.value }))
                  }
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
                />
                <input
                  type="time"
                  value={sessionDraft.endTime}
                  onChange={(e) =>
                    setSessionDraft((prev) => ({ ...prev, endTime: e.target.value }))
                  }
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <input
                value={sessionDraft.timezone}
                onChange={(e) =>
                  setSessionDraft((prev) => ({ ...prev, timezone: e.target.value }))
                }
                placeholder="Timezone"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              />
              <input
                value={sessionDraft.capacityOverride}
                onChange={(e) =>
                  setSessionDraft((prev) => ({
                    ...prev,
                    capacityOverride: e.target.value,
                  }))
                }
                placeholder="Capacity override"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              />
            </div>

            {sessionMessage ? (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                {sessionMessage}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#6D28FF] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#5b21d8] disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {editingSessionId ? "Save Session" : "Create Session"}
            </button>
          </form>
        </ModalShell>

        <ModalShell
          open={isTicketTypeModalOpen}
          title={editingTicketType ? "Edit Ticket Type" : "Create Ticket Type"}
          subtitle="Define the commercial inventory for this event."
          onClose={() => setIsTicketTypeModalOpen(false)}
        >
          <form onSubmit={handleSaveTicketType} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <input
                value={ticketTypeDraft.code}
                onChange={(e) =>
                  setTicketTypeDraft((prev) => ({ ...prev, code: e.target.value }))
                }
                placeholder="Code"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              />
              <input
                value={ticketTypeDraft.name}
                onChange={(e) =>
                  setTicketTypeDraft((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Name"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              />
            </div>

            <textarea
              value={ticketTypeDraft.description}
              onChange={(e) =>
                setTicketTypeDraft((prev) => ({ ...prev, description: e.target.value }))
              }
              placeholder="Description"
              rows={3}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
            />

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <input
                value={ticketTypeDraft.basePrice}
                onChange={(e) =>
                  setTicketTypeDraft((prev) => ({ ...prev, basePrice: e.target.value }))
                }
                placeholder="Base price"
                className="rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              />
              <input
                value={ticketTypeDraft.currency}
                onChange={(e) =>
                  setTicketTypeDraft((prev) => ({ ...prev, currency: e.target.value }))
                }
                placeholder="Currency"
                className="rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              />
              <input
                value={ticketTypeDraft.totalInventory}
                onChange={(e) =>
                  setTicketTypeDraft((prev) => ({ ...prev, totalInventory: e.target.value }))
                }
                placeholder="Inventory"
                className="rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              />
              <select
                value={ticketTypeDraft.inventoryMode}
                onChange={(e) =>
                  setTicketTypeDraft((prev) => ({ ...prev, inventoryMode: e.target.value }))
                }
                className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              >
                <option value="GENERAL_ADMISSION">GENERAL_ADMISSION</option>
                <option value="RESERVED_SEATING">RESERVED_SEATING</option>
                <option value="HYBRID">HYBRID</option>
              </select>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <input
                value={ticketTypeDraft.minPerOrder}
                onChange={(e) =>
                  setTicketTypeDraft((prev) => ({ ...prev, minPerOrder: e.target.value }))
                }
                placeholder="Min per order"
                className="rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              />
              <input
                value={ticketTypeDraft.maxPerOrder}
                onChange={(e) =>
                  setTicketTypeDraft((prev) => ({ ...prev, maxPerOrder: e.target.value }))
                }
                placeholder="Max per order"
                className="rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              />
              <input
                value={ticketTypeDraft.maxPerUser}
                onChange={(e) =>
                  setTicketTypeDraft((prev) => ({ ...prev, maxPerUser: e.target.value }))
                }
                placeholder="Max per user"
                className="rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              />
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {TICKET_TYPE_TOGGLE_FIELDS.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() =>
                    setTicketTypeDraft((prev) => ({
                      ...prev,
                      [key]: !prev[key],
                    }))
                  }
                  className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700"
                >
                  <span>{label}</span>
                  <span
                    className={cx(
                      "rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase",
                      ticketTypeDraft[key]
                        ? "bg-[#F4EEFF] text-[#6D28FF]"
                        : "bg-white text-slate-500",
                    )}
                  >
                    {ticketTypeDraft[key] ? "On" : "Off"}
                  </span>
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={isTicketingLoading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#6D28FF] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#5b21d8] disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {editingTicketType ? "Save Ticket Type" : "Create Ticket Type"}
            </button>
          </form>
        </ModalShell>

        <ModalShell
          open={isPricingRuleModalOpen}
          title="Create Pricing Rule"
          subtitle="Model price overrides, discounts, or surcharges for event inventory."
          onClose={() => setIsPricingRuleModalOpen(false)}
        >
          <form onSubmit={handleSavePricingRule} className="space-y-4">
            <select
              value={pricingRuleDraft.ticketTypeId}
              onChange={(e) =>
                setPricingRuleDraft((prev) => ({ ...prev, ticketTypeId: e.target.value }))
              }
              className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
            >
              <option value="">Select ticket type</option>
              {ticketTypes.map((ticketType) => (
                <option key={ticketType.id} value={ticketType.id}>
                  {ticketType.name}
                </option>
              ))}
            </select>

            <div className="grid gap-4 md:grid-cols-2">
              <select
                value={pricingRuleDraft.ruleType}
                onChange={(e) =>
                  setPricingRuleDraft((prev) => ({
                    ...prev,
                    ruleType: e.target.value as PricingRuleType,
                  }))
                }
                className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              >
                <option value="ABSOLUTE_PRICE">ABSOLUTE_PRICE</option>
                <option value="AMOUNT_ADJUSTMENT">AMOUNT_ADJUSTMENT</option>
                <option value="PERCENT_ADJUSTMENT">PERCENT_ADJUSTMENT</option>
              </select>
              <input
                value={pricingRuleDraft.value}
                onChange={(e) =>
                  setPricingRuleDraft((prev) => ({ ...prev, value: e.target.value }))
                }
                placeholder="Rule value"
                className="rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <select
                value={pricingRuleDraft.sessionId}
                onChange={(e) =>
                  setPricingRuleDraft((prev) => ({ ...prev, sessionId: e.target.value }))
                }
                className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              >
                <option value="">Any session</option>
                {detailEvent?.sessions?.map((session) => (
                  <option key={session.id} value={session.id}>
                    {session.name || "Main session"}
                  </option>
                ))}
              </select>
              <input
                value={pricingRuleDraft.eventSectionConfigId}
                onChange={(e) =>
                  setPricingRuleDraft((prev) => ({
                    ...prev,
                    eventSectionConfigId: e.target.value,
                  }))
                }
                placeholder="Section config id"
                className="rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <input
                value={pricingRuleDraft.currency}
                onChange={(e) =>
                  setPricingRuleDraft((prev) => ({ ...prev, currency: e.target.value }))
                }
                placeholder="Currency"
                className="rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              />
              <input
                value={pricingRuleDraft.minQuantity}
                onChange={(e) =>
                  setPricingRuleDraft((prev) => ({ ...prev, minQuantity: e.target.value }))
                }
                placeholder="Min quantity"
                className="rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              />
              <input
                value={pricingRuleDraft.maxQuantity}
                onChange={(e) =>
                  setPricingRuleDraft((prev) => ({ ...prev, maxQuantity: e.target.value }))
                }
                placeholder="Max quantity"
                className="rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <input
                value={pricingRuleDraft.priority}
                onChange={(e) =>
                  setPricingRuleDraft((prev) => ({ ...prev, priority: e.target.value }))
                }
                placeholder="Priority"
                className="rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              />
              <button
                type="button"
                onClick={() =>
                  setPricingRuleDraft((prev) => ({ ...prev, isActive: !prev.isActive }))
                }
                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700"
              >
                <span>Rule active</span>
                <span
                  className={cx(
                    "rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase",
                    pricingRuleDraft.isActive
                      ? "bg-[#F4EEFF] text-[#6D28FF]"
                      : "bg-white text-slate-500",
                  )}
                >
                  {pricingRuleDraft.isActive ? "On" : "Off"}
                </span>
              </button>
            </div>

            <button
              type="submit"
              disabled={isTicketingLoading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#6D28FF] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#5b21d8] disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              Create Pricing Rule
            </button>
          </form>
        </ModalShell>

        <ModalShell
          open={isSectionAccessModalOpen}
          title="Attach Section Access"
          subtitle="Map ticket types to layout-aware seating sections for reserved or hybrid flows."
          onClose={() => setIsSectionAccessModalOpen(false)}
        >
          <form onSubmit={handleSaveSectionAccess} className="space-y-4">
            <select
              value={sectionAccessDraft.ticketTypeId}
              onChange={(e) =>
                setSectionAccessDraft((prev) => ({ ...prev, ticketTypeId: e.target.value }))
              }
              className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
            >
              <option value="">Select ticket type</option>
              {ticketTypes.map((ticketType) => (
                <option key={ticketType.id} value={ticketType.id}>
                  {ticketType.name}
                </option>
              ))}
            </select>

            <input
              value={sectionAccessDraft.eventVenueConfigId}
              onChange={(e) =>
                setSectionAccessDraft((prev) => ({
                  ...prev,
                  eventVenueConfigId: e.target.value,
                }))
              }
              placeholder="Event venue config id"
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
            />

            <input
              value={sectionAccessDraft.eventSectionConfigId}
              onChange={(e) =>
                setSectionAccessDraft((prev) => ({
                  ...prev,
                  eventSectionConfigId: e.target.value,
                }))
              }
              placeholder="Event section config id"
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
            />

            <div className="grid gap-4 md:grid-cols-3">
              <input
                value={sectionAccessDraft.priority}
                onChange={(e) =>
                  setSectionAccessDraft((prev) => ({ ...prev, priority: e.target.value }))
                }
                placeholder="Priority"
                className="rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              />
              <button
                type="button"
                onClick={() =>
                  setSectionAccessDraft((prev) => ({ ...prev, isActive: !prev.isActive }))
                }
                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700"
              >
                <span>Active</span>
                <span className="text-xs font-semibold uppercase text-slate-500">
                  {sectionAccessDraft.isActive ? "On" : "Off"}
                </span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setSectionAccessDraft((prev) => ({
                    ...prev,
                    allowAutoAssign: !prev.allowAutoAssign,
                  }))
                }
                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700"
              >
                <span>Auto assign</span>
                <span className="text-xs font-semibold uppercase text-slate-500">
                  {sectionAccessDraft.allowAutoAssign ? "On" : "Off"}
                </span>
              </button>
            </div>

            <button
              type="submit"
              disabled={isTicketingLoading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#6D28FF] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#5b21d8] disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              Attach Section Access
            </button>
          </form>
        </ModalShell>
      </div>
    </OrganizerShell>
  );
}
