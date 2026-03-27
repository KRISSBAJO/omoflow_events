"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  Loader2,
  Receipt,
  Ticket,
  UserRound,
  Wallet,
  XCircle,
} from "lucide-react";

import { OrganizerPanelCard } from "@/components/organizer/organizer-ui";
import { useBookings } from "@/hooks/use-bookings";
import { usePayments } from "@/hooks/use-payments";
import type { EventSessionRecord } from "@/types/event";
import type { BookingStatus } from "@/types/booking";

type OrganizerEventBookingsPanelProps = {
  eventId?: string;
  synced: boolean;
  sessions: EventSessionRecord[];
};

type BookingFilter = "ALL" | BookingStatus;

const PAYMENT_PROVIDER_OPTIONS = [
  "STRIPE",
  "PAYSTACK",
  "FLUTTERWAVE",
  "MANUAL",
] as const;

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function formatMoney(value: string | number | undefined, currency = "USD") {
  const amount = Number(value ?? 0);

  if (Number.isNaN(amount)) {
    return `${currency} ${value ?? 0}`;
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

function statusTone(status?: string) {
  switch (status) {
    case "CONFIRMED":
    case "CAPTURED":
    case "SUCCEEDED":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "PENDING_PAYMENT":
    case "PENDING":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "CANCELLED":
    case "FAILED":
    case "REFUNDED":
      return "bg-rose-50 text-rose-700 border-rose-200";
    default:
      return "bg-slate-50 text-slate-700 border-slate-200";
  }
}

function sessionLabelFromId(sessions: EventSessionRecord[], sessionId: string) {
  const match = sessions.find((session) => session.id === sessionId);
  if (!match) {
    return sessionId;
  }

  return match.name || new Date(match.startsAt).toLocaleString();
}

export function OrganizerEventBookingsPanel({
  eventId,
  synced,
  sessions,
}: OrganizerEventBookingsPanelProps) {
  const {
    bookings,
    booking,
    isLoading,
    error,
    loadBookings,
    loadBooking,
    cancelBooking,
  } = useBookings();
  const {
    paymentIntent,
    isLoading: isPaymentsLoading,
    error: paymentsError,
    createIntent,
  } = usePayments();

  const [filter, setFilter] = useState<BookingFilter>("ALL");
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [provider, setProvider] = useState<(typeof PAYMENT_PROVIDER_OPTIONS)[number]>("STRIPE");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!synced || !eventId) {
      return;
    }

    void loadBookings({ eventId }).catch(() => undefined);
  }, [eventId, synced, loadBookings]);

  useEffect(() => {
    if (!selectedBookingId) {
      return;
    }

    void loadBooking(selectedBookingId).catch(() => undefined);
  }, [selectedBookingId, loadBooking]);

  useEffect(() => {
    if (!bookings.length) {
      setSelectedBookingId(null);
      return;
    }

    if (!selectedBookingId || !bookings.some((item) => item.id === selectedBookingId)) {
      setSelectedBookingId(bookings[0].id);
    }
  }, [bookings, selectedBookingId]);

  const filteredBookings = useMemo(() => {
    if (filter === "ALL") {
      return bookings;
    }

    return bookings.filter((item) => item.status === filter);
  }, [bookings, filter]);

  const selectedBooking = useMemo(() => {
    if (!selectedBookingId) {
      return null;
    }

    if (booking?.id === selectedBookingId) {
      return booking;
    }

    return bookings.find((item) => item.id === selectedBookingId) ?? null;
  }, [booking, bookings, selectedBookingId]);

  const metrics = useMemo(() => {
    const totalRevenue = bookings.reduce(
      (sum, item) => sum + Number(item.totalAmount ?? 0),
      0,
    );

    return {
      total: bookings.length,
      confirmed: bookings.filter((item) => item.status === "CONFIRMED").length,
      pending: bookings.filter((item) => item.status === "PENDING_PAYMENT").length,
      cancelled: bookings.filter((item) => item.status === "CANCELLED").length,
      revenue: totalRevenue,
      seats: bookings.reduce(
        (sum, item) => sum + (item.bookedSeats?.length ?? 0),
        0,
      ),
    };
  }, [bookings]);

  async function handleRefresh(selectedId?: string | null) {
    if (!eventId) {
      return;
    }

    await loadBookings({ eventId });

    if (selectedId) {
      await loadBooking(selectedId);
    }
  }

  async function handleCancelBooking() {
    if (!selectedBookingId) {
      return;
    }

    setMessage("");

    try {
      await cancelBooking(selectedBookingId, {
        reason: cancelReason.trim() || undefined,
      });
      await handleRefresh(selectedBookingId);
      setCancelReason("");
      setMessage("Booking cancelled and inventory restored where applicable.");
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : "Failed to cancel booking.",
      );
    }
  }

  async function handleCreatePaymentIntent() {
    if (!selectedBookingId) {
      return;
    }

    setMessage("");

    try {
      await createIntent({
        bookingId: selectedBookingId,
        provider,
      });
      await handleRefresh(selectedBookingId);
      setMessage("Payment intent created for the selected booking.");
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : "Failed to create payment intent.",
      );
    }
  }

  if (!synced || !eventId) {
    return (
      <OrganizerPanelCard
        title="Bookings Command"
        description="Booking operations unlock once the event is synced."
      >
        <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center text-sm text-slate-500">
          Sync this event first before viewing booking operations.
        </div>
      </OrganizerPanelCard>
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <div className="rounded-[24px] border border-slate-200 bg-white px-5 py-5 shadow-[0_10px_24px_rgba(15,23,42,0.04)]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            Total Bookings
          </p>
          <p className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
            {metrics.total}
          </p>
        </div>
        <div className="rounded-[24px] border border-slate-200 bg-white px-5 py-5 shadow-[0_10px_24px_rgba(15,23,42,0.04)]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            Confirmed
          </p>
          <p className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
            {metrics.confirmed}
          </p>
        </div>
        <div className="rounded-[24px] border border-slate-200 bg-white px-5 py-5 shadow-[0_10px_24px_rgba(15,23,42,0.04)]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            Pending Payment
          </p>
          <p className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
            {metrics.pending}
          </p>
        </div>
        <div className="rounded-[24px] border border-slate-200 bg-white px-5 py-5 shadow-[0_10px_24px_rgba(15,23,42,0.04)]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            Revenue Booked
          </p>
          <p className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
            {formatMoney(metrics.revenue, bookings[0]?.currency || "USD")}
          </p>
        </div>
        <div className="rounded-[24px] border border-slate-200 bg-white px-5 py-5 shadow-[0_10px_24px_rgba(15,23,42,0.04)]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            Seats Allocated
          </p>
          <p className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
            {metrics.seats}
          </p>
        </div>
      </div>

      {(message || error || paymentsError) && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
          {message || error || paymentsError}
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[0.92fr_1.08fr]">
        <OrganizerPanelCard
          title="Booking Pipeline"
          description="Filter the event pipeline, monitor buyer progression, and drill into each order."
        >
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {(["ALL", "PENDING_PAYMENT", "CONFIRMED", "CANCELLED"] as const).map(
                (status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setFilter(status)}
                    className={cx(
                      "rounded-full px-4 py-2.5 text-sm font-semibold transition",
                      filter === status
                        ? "bg-[#6D28FF] text-white"
                        : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
                    )}
                  >
                    {status === "ALL" ? "All" : status.replaceAll("_", " ")}
                  </button>
                ),
              )}
            </div>

            {isLoading && !bookings.length ? (
              <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
                Loading bookings...
              </div>
            ) : filteredBookings.length ? (
              <div className="space-y-3">
                {filteredBookings.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedBookingId(item.id);
                      setMessage("");
                    }}
                    className={cx(
                      "w-full rounded-[24px] border px-4 py-4 text-left transition",
                      selectedBookingId === item.id
                        ? "border-[#6D28FF]/35 bg-[#faf7ff] shadow-[0_12px_30px_rgba(109,40,255,0.08)]"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50",
                    )}
                  >
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                      <div>
                        <p className="text-sm font-semibold text-slate-950">
                          {item.customerName || item.customerEmail || item.bookingNumber}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {item.bookingNumber} - {sessionLabelFromId(sessions, item.sessionId)}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {formatMoney(item.totalAmount, item.currency)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={cx(
                            "rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em]",
                            statusTone(item.status),
                          )}
                        >
                          {item.status.replaceAll("_", " ")}
                        </span>
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                          {item.bookedSeats?.length ?? 0} seats
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
                No bookings match the selected filter yet.
              </div>
            )}
          </div>
        </OrganizerPanelCard>

        <OrganizerPanelCard
          title="Booking Detail"
          description="Inspect purchaser details, seats, financial intent, and lifecycle controls."
        >
          {selectedBooking ? (
            <div className="space-y-5">
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4">
                  <div className="flex items-center gap-2 text-slate-500">
                    <Receipt className="h-4 w-4" />
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em]">
                      Booking
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-slate-950">
                    {selectedBooking.bookingNumber}
                  </p>
                </div>
                <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4">
                  <div className="flex items-center gap-2 text-slate-500">
                    <CalendarClock className="h-4 w-4" />
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em]">
                      Session
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-slate-950">
                    {sessionLabelFromId(sessions, selectedBooking.sessionId)}
                  </p>
                </div>
                <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4">
                  <div className="flex items-center gap-2 text-slate-500">
                    <Wallet className="h-4 w-4" />
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em]">
                      Total
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-slate-950">
                    {formatMoney(selectedBooking.totalAmount, selectedBooking.currency)}
                  </p>
                </div>
                <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4">
                  <div className="flex items-center gap-2 text-slate-500">
                    <CheckCircle2 className="h-4 w-4" />
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em]">
                      Status
                    </span>
                  </div>
                  <span
                    className={cx(
                      "mt-2 inline-flex rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em]",
                      statusTone(selectedBooking.status),
                    )}
                  >
                    {selectedBooking.status.replaceAll("_", " ")}
                  </span>
                </div>
              </div>

              <div className="grid gap-5 xl:grid-cols-[0.94fr_1.06fr]">
                <div className="space-y-5">
                  <div className="rounded-[24px] border border-slate-200 bg-white p-5">
                    <div className="flex items-center gap-2">
                      <UserRound className="h-4 w-4 text-[#6D28FF]" />
                      <p className="text-sm font-semibold text-slate-950">
                        Buyer Identity
                      </p>
                    </div>
                    <div className="mt-4 space-y-2 text-sm text-slate-600">
                      <p>
                        <span className="font-semibold text-slate-950">Name:</span>{" "}
                        {selectedBooking.customerName || "Not supplied"}
                      </p>
                      <p>
                        <span className="font-semibold text-slate-950">Email:</span>{" "}
                        {selectedBooking.customerEmail || "Not supplied"}
                      </p>
                      <p>
                        <span className="font-semibold text-slate-950">Phone:</span>{" "}
                        {selectedBooking.customerPhone || "Not supplied"}
                      </p>
                      <p>
                        <span className="font-semibold text-slate-950">Created:</span>{" "}
                        {selectedBooking.createdAt
                          ? new Date(selectedBooking.createdAt).toLocaleString()
                          : "Unknown"}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-[24px] border border-slate-200 bg-white p-5">
                    <div className="flex items-center gap-2">
                      <Ticket className="h-4 w-4 text-[#6D28FF]" />
                      <p className="text-sm font-semibold text-slate-950">
                        Line Items
                      </p>
                    </div>
                    <div className="mt-4 space-y-3">
                      {selectedBooking.items?.length ? (
                        selectedBooking.items.map((item) => (
                          <div
                            key={item.id}
                            className="rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-4"
                          >
                            <p className="text-sm font-semibold text-slate-950">
                              Ticket type {item.ticketTypeId}
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                              Qty {item.quantity} - {formatMoney(item.lineTotal, selectedBooking.currency)}
                            </p>
                          </div>
                        ))
                      ) : (
                        <div className="rounded-[20px] border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
                          No line items loaded for this booking.
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="rounded-[24px] border border-slate-200 bg-white p-5">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-[#6D28FF]" />
                      <p className="text-sm font-semibold text-slate-950">
                        Lifecycle Controls
                      </p>
                    </div>
                    <div className="mt-4 space-y-3">
                      <textarea
                        value={cancelReason}
                        onChange={(event) => setCancelReason(event.target.value)}
                        placeholder="Optional cancellation reason"
                        rows={3}
                        className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
                      />
                      <button
                        type="button"
                        onClick={() => void handleCancelBooking()}
                        disabled={
                          isLoading ||
                          selectedBooking.status === "CANCELLED" ||
                          selectedBooking.status === "REFUNDED" ||
                          selectedBooking.status === "PARTIALLY_REFUNDED"
                        }
                        className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-white px-4 py-3 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                      >
                        <XCircle className="h-4 w-4" />
                        Cancel Booking
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-5">
                  <div className="rounded-[24px] border border-slate-200 bg-white p-5">
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4 text-[#6D28FF]" />
                      <p className="text-sm font-semibold text-slate-950">
                        Payment Intent Operations
                      </p>
                    </div>

                    <div className="mt-4 grid gap-3 md:grid-cols-[1fr_auto]">
                      <select
                        value={provider}
                        onChange={(event) =>
                          setProvider(
                            event.target.value as (typeof PAYMENT_PROVIDER_OPTIONS)[number],
                          )
                        }
                        className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
                      >
                        {PAYMENT_PROVIDER_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => void handleCreatePaymentIntent()}
                        disabled={
                          isPaymentsLoading ||
                          selectedBooking.status !== "PENDING_PAYMENT"
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#6D28FF] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#5b21d8] disabled:opacity-50"
                      >
                        {isPaymentsLoading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <CreditCard className="h-4 w-4" />
                        )}
                        Create Intent
                      </button>
                    </div>

                    {paymentIntent?.bookingId === selectedBooking.id ? (
                      <div className="mt-4 rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-600">
                        <p className="font-semibold text-slate-950">
                          Latest created intent
                        </p>
                        <p className="mt-1">
                          {paymentIntent.provider} - {paymentIntent.status}
                        </p>
                        <p className="mt-1">
                          {formatMoney(paymentIntent.amount, paymentIntent.currency)}
                        </p>
                      </div>
                    ) : null}

                    <div className="mt-4 space-y-3">
                      {selectedBooking.paymentIntents?.length ? (
                        selectedBooking.paymentIntents.map((intent) => (
                          <div
                            key={intent.id}
                            className="rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-4"
                          >
                            <div className="flex items-center justify-between gap-3">
                              <div>
                                <p className="text-sm font-semibold text-slate-950">
                                  {intent.provider || "Provider"}
                                </p>
                                <p className="mt-1 text-sm text-slate-500">
                                  {formatMoney(intent.amount, intent.currency || selectedBooking.currency)}
                                </p>
                              </div>
                              <span
                                className={cx(
                                  "rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em]",
                                  statusTone(intent.status),
                                )}
                              >
                                {(intent.status || "UNKNOWN").replaceAll("_", " ")}
                              </span>
                            </div>
                            {intent.checkoutUrl ? (
                              <a
                                href={intent.checkoutUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-3 inline-flex text-sm font-semibold text-[#6D28FF] hover:text-[#5b21d8]"
                              >
                                Open checkout link
                              </a>
                            ) : null}
                          </div>
                        ))
                      ) : (
                        <div className="rounded-[20px] border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
                          No payment intents recorded for this booking yet.
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="rounded-[24px] border border-slate-200 bg-white p-5">
                    <div className="flex items-center gap-2">
                      <Ticket className="h-4 w-4 text-[#6D28FF]" />
                      <p className="text-sm font-semibold text-slate-950">
                        Seat Allocation
                      </p>
                    </div>
                    <div className="mt-4 space-y-3">
                      {selectedBooking.bookedSeats?.length ? (
                        selectedBooking.bookedSeats.map((seat) => (
                          <div
                            key={seat.id}
                            className="rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-4"
                          >
                            <p className="text-sm font-semibold text-slate-950">
                              {seat.sectionName || "Section"} {seat.rowLabel ? `- Row ${seat.rowLabel}` : ""}
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                              Seat {seat.seatLabel || seat.sessionSeatInventoryId}
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                              {formatMoney(seat.seatPrice, seat.currency)}
                            </p>
                          </div>
                        ))
                      ) : (
                        <div className="rounded-[20px] border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
                          No reserved seats attached to this booking.
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="rounded-[24px] border border-slate-200 bg-white p-5">
                    <div className="flex items-center gap-2">
                      <Wallet className="h-4 w-4 text-[#6D28FF]" />
                      <p className="text-sm font-semibold text-slate-950">
                        Refund Ledger
                      </p>
                    </div>
                    <div className="mt-4 space-y-3">
                      {selectedBooking.refunds?.length ? (
                        selectedBooking.refunds.map((refund) => (
                          <div
                            key={refund.id}
                            className="rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-4"
                          >
                            <div className="flex items-center justify-between gap-3">
                              <p className="text-sm font-semibold text-slate-950">
                                {formatMoney(refund.amount, refund.currency || selectedBooking.currency)}
                              </p>
                              <span
                                className={cx(
                                  "rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em]",
                                  statusTone(refund.status),
                                )}
                              >
                                {(refund.status || "UNKNOWN").replaceAll("_", " ")}
                              </span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="rounded-[20px] border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
                          No refunds have been recorded for this booking.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center text-sm text-slate-500">
              Select a booking from the left to inspect buyer details, payments, and seat allocations.
            </div>
          )}
        </OrganizerPanelCard>
      </div>
    </div>
  );
}
