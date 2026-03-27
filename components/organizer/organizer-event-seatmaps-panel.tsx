"use client";

import { useEffect, useMemo, useState } from "react";
import { Layers3, RefreshCcw, Rows4, ScanSearch, Sparkles, Ticket, Warehouse } from "lucide-react";

import { useSeatmaps } from "@/hooks/use-seatmaps";
import { useVenues } from "@/hooks/use-venues";
import type { EventSessionRecord, SeatingMode } from "@/types/event";
import type { SeatInventoryStatus } from "@/types/seatmap";
import type { VenueLayoutRecord } from "@/types/venue";

type SeatmapBinding = {
  venueId: string;
  layoutId: string;
  sessionId: string;
};

type OrganizerEventSeatmapsPanelProps = {
  eventId?: string;
  sessions?: EventSessionRecord[];
  seatingMode?: SeatingMode;
  synced?: boolean;
};

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function bindingKey(eventId?: string) {
  return `omoshow.organizer.event.seatmaps.${eventId ?? "draft"}.v1`;
}

function summarizeLayout(layout?: VenueLayoutRecord | null) {
  if (!layout) {
    return {
      sections: 0,
      rows: 0,
      seats: 0,
    };
  }

  const sections = layout.sections?.length ?? layout._count?.sections ?? 0;
  const rows =
    layout.sections?.reduce((sum, section) => sum + (section.rows?.length ?? 0), 0) ?? 0;
  const seats = layout.seats?.length ?? layout._count?.seats ?? 0;

  return { sections, rows, seats };
}

export function OrganizerEventSeatmapsPanel({
  eventId,
  sessions = [],
  seatingMode,
  synced = false,
}: OrganizerEventSeatmapsPanelProps) {
  const {
    venues,
    venue,
    layout,
    error: venuesError,
    loadVenues,
    loadVenue,
    loadLayout,
  } = useVenues();
  const {
    inventory,
    lastGenerationResult,
    lastReleaseResult,
    isLoading: isSeatmapsLoading,
    error: seatmapsError,
    loadInventory,
    generateInventory,
    releaseExpiredHolds,
  } = useSeatmaps();

  const [binding, setBinding] = useState<SeatmapBinding>({
    venueId: "",
    layoutId: "",
    sessionId: "",
  });
  const [inventoryStatus, setInventoryStatus] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    void loadVenues({ pageSize: 50 }).catch(() => undefined);
  }, [loadVenues]);

  useEffect(() => {
    if (!eventId || typeof window === "undefined") {
      return;
    }

    const raw = window.localStorage.getItem(bindingKey(eventId));
    if (!raw) {
      return;
    }

    try {
      const parsed = JSON.parse(raw) as SeatmapBinding;
      setBinding((prev) => ({
        venueId: parsed.venueId || prev.venueId,
        layoutId: parsed.layoutId || prev.layoutId,
        sessionId: parsed.sessionId || prev.sessionId,
      }));
    } catch {
      window.localStorage.removeItem(bindingKey(eventId));
    }
  }, [eventId]);

  useEffect(() => {
    if (!eventId || typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem(bindingKey(eventId), JSON.stringify(binding));
  }, [binding, eventId]);

  useEffect(() => {
    if (!binding.venueId) {
      return;
    }

    void loadVenue(binding.venueId).catch(() => undefined);
  }, [binding.venueId, loadVenue]);

  useEffect(() => {
    if (!binding.layoutId) {
      return;
    }

    void loadLayout(binding.layoutId).catch(() => undefined);
  }, [binding.layoutId, loadLayout]);

  useEffect(() => {
    if (!binding.sessionId) {
      return;
    }

    void loadInventory(binding.sessionId, {
      status: inventoryStatus || undefined,
    }).catch(() => undefined);
  }, [binding.sessionId, inventoryStatus, loadInventory]);

  useEffect(() => {
    if (!binding.sessionId && sessions[0]?.id) {
      setBinding((prev) => ({
        ...prev,
        sessionId: sessions[0]?.id ?? "",
      }));
    }
  }, [binding.sessionId, sessions]);

  const selectedVenue = venues.find((item) => item.id === binding.venueId) ?? venue ?? null;
  const selectedLayout =
    layout?.id === binding.layoutId
      ? layout
      : selectedVenue?.layouts?.find((item) => item.id === binding.layoutId) ?? null;
  const layoutSummary = summarizeLayout(selectedLayout);
  const seatMapReady =
    seatingMode === "RESERVED_SEATING" || seatingMode === "HYBRID";
  const inventoryCounts = useMemo(() => {
    return inventory.reduce(
      (acc, item) => {
        acc[item.status] = (acc[item.status] ?? 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );
  }, [inventory]);

  async function handleGenerateInventory(sessionId?: string) {
    if (!eventId) {
      setMessage("Sync the event before generating seat inventory.");
      return;
    }

    setMessage("");

    try {
      await generateInventory(eventId, {
        sessionId: sessionId || undefined,
      });

      if (sessionId || binding.sessionId) {
        await loadInventory(sessionId || binding.sessionId, {
          status: inventoryStatus || undefined,
        });
      }

      setMessage("Seat inventory generated successfully.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Failed to generate seat inventory.",
      );
    }
  }

  async function handleReleaseExpiredHolds() {
    setMessage("");

    try {
      await releaseExpiredHolds();

      if (binding.sessionId) {
        await loadInventory(binding.sessionId, {
          status: inventoryStatus || undefined,
        });
      }

      setMessage("Expired holds released.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Failed to release expired holds.",
      );
    }
  }

  return (
    <div className="space-y-5">
      {message || venuesError || seatmapsError ? (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
          {message || venuesError || seatmapsError}
        </div>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
        <div className="space-y-5">
          <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_10px_24px_rgba(15,23,42,0.04)]">
            <div className="flex items-center gap-2">
              <Warehouse className="h-4 w-4 text-[#6D28FF]" />
              <p className="text-sm font-semibold text-slate-950">
                Event Layout Binding
              </p>
            </div>

            <div className="mt-4 grid gap-4">
              <select
                value={binding.venueId}
                onChange={(event) =>
                  setBinding({
                    venueId: event.target.value,
                    layoutId: "",
                    sessionId: binding.sessionId,
                  })
                }
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              >
                <option value="">Select venue</option>
                {venues.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>

              <select
                value={binding.layoutId}
                onChange={(event) =>
                  setBinding((prev) => ({
                    ...prev,
                    layoutId: event.target.value,
                  }))
                }
                disabled={!selectedVenue}
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF] disabled:opacity-50"
              >
                <option value="">Select layout</option>
                {selectedVenue?.layouts?.map((layout) => (
                  <option key={layout.id} value={layout.id}>
                    {layout.name} • v{layout.version}
                  </option>
                ))}
              </select>

              <select
                value={binding.sessionId}
                onChange={(event) =>
                  setBinding((prev) => ({
                    ...prev,
                    sessionId: event.target.value,
                  }))
                }
                disabled={!sessions.length}
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF] disabled:opacity-50"
              >
                <option value="">Select session</option>
                {sessions.map((session) => (
                  <option key={session.id} value={session.id}>
                    {session.name || "Main session"} •{" "}
                    {new Date(session.startsAt).toLocaleString()}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Sections
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-950">
                  {layoutSummary.sections}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Rows
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-950">
                  {layoutSummary.rows}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Seats
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-950">
                  {layoutSummary.seats}
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#6D28FF]" />
                <p className="text-sm font-semibold text-slate-950">
                  Operational note
                </p>
              </div>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                {seatMapReady
                  ? "This event format is seat-map capable. The venue/layout choice is persisted locally for the organizer workflow until a dedicated backend binding endpoint is introduced."
                  : "This event format is general-admission first. You can still inspect layouts and generate inventory, but seat maps are not required for launch."}
              </p>
            </div>
          </div>

          <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_10px_24px_rgba(15,23,42,0.04)]">
            <div className="flex items-center gap-2">
              <Rows4 className="h-4 w-4 text-[#6D28FF]" />
              <p className="text-sm font-semibold text-slate-950">
                Selected Layout Preview
              </p>
            </div>

            {selectedLayout ? (
              <div className="mt-4 space-y-3">
                {(selectedLayout.sections ?? []).slice(0, 8).map((section) => (
                  <div
                    key={section.id}
                    className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-950">
                          {section.name}
                        </p>
                        <p className="mt-1 text-xs uppercase tracking-[0.14em] text-slate-500">
                          {section.code || section.kind || "STANDARD"}
                        </p>
                      </div>
                      <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#6D28FF]">
                        {section.seats?.length ?? 0} seats
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 rounded-[24px] border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
                Select a venue layout to preview available sections.
              </div>
            )}
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_10px_24px_rgba(15,23,42,0.04)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ScanSearch className="h-4 w-4 text-[#6D28FF]" />
                <p className="text-sm font-semibold text-slate-950">
                  Inventory Generation
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void handleGenerateInventory(binding.sessionId || undefined)}
                  disabled={!synced || !eventId || !binding.sessionId || isSeatmapsLoading}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#6D28FF] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#5b21d8] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Ticket className="h-4 w-4" />
                  Generate Session Inventory
                </button>
                <button
                  type="button"
                  onClick={() => void handleGenerateInventory()}
                  disabled={!synced || !eventId || isSeatmapsLoading}
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-[#6D28FF]/30 hover:text-[#6D28FF] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Layers3 className="h-4 w-4" />
                  Generate All Sessions
                </button>
                <button
                  type="button"
                  onClick={() => void handleReleaseExpiredHolds()}
                  disabled={isSeatmapsLoading}
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-[#6D28FF]/30 hover:text-[#6D28FF] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RefreshCcw className="h-4 w-4" />
                  Release Expired Holds
                </button>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Last generation
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-950">
                  {lastGenerationResult
                    ? `${lastGenerationResult.processedSeats} seats / ${lastGenerationResult.sessions} session(s)`
                    : "No generation run yet"}
                </p>
              </div>

              <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Last expired release
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-950">
                  {lastReleaseResult
                    ? `${lastReleaseResult.released} released`
                    : "No release run yet"}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_10px_24px_rgba(15,23,42,0.04)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Ticket className="h-4 w-4 text-[#6D28FF]" />
                <p className="text-sm font-semibold text-slate-950">
                  Inventory Preview
                </p>
              </div>

              <select
                value={inventoryStatus}
                onChange={(event) => setInventoryStatus(event.target.value)}
                className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
              >
                <option value="">All statuses</option>
                {["AVAILABLE", "HELD", "SOLD", "BLOCKED"].map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-4">
              {(["AVAILABLE", "HELD", "SOLD", "BLOCKED"] as SeatInventoryStatus[]).map(
                (status) => (
                  <div
                    key={status}
                    className="rounded-[20px] border border-slate-200 bg-slate-50 px-3 py-3"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      {status}
                    </p>
                    <p className="mt-2 text-sm font-semibold text-slate-950">
                      {inventoryCounts[status] ?? 0}
                    </p>
                  </div>
                ),
              )}
            </div>

            {binding.sessionId && inventory.length ? (
              <div className="mt-5 space-y-3">
                {inventory.slice(0, 20).map((seat) => (
                  <div
                    key={seat.id}
                    className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-950">
                          {seat.venueSeat?.label || seat.venueSeat?.seatNumber || seat.id}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {seat.venueSeat?.section?.name || "Section pending"}
                          {" • "}
                          {seat.venueSeat?.row?.name || "No row"}
                        </p>
                      </div>
                      <span
                        className={cx(
                          "rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em]",
                          seat.status === "AVAILABLE"
                            ? "bg-emerald-50 text-emerald-600"
                            : seat.status === "HELD"
                              ? "bg-amber-50 text-amber-600"
                              : seat.status === "SOLD"
                                ? "bg-rose-50 text-rose-600"
                                : "bg-slate-200 text-slate-700",
                        )}
                      >
                        {seat.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-5 rounded-[24px] border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
                Choose a session and generate inventory to inspect seat availability.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
