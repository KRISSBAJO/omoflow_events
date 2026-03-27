"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  CalendarClock,
  CreditCard,
  ReceiptText,
  Sparkles,
} from "lucide-react";

import { useBookings } from "@/hooks/use-bookings";
import { usePayments } from "@/hooks/use-payments";
import { eventService } from "@/services/event.service";
import { useAuthStore } from "@/store/use-auth-store";
import type { BookingRecord } from "@/types/booking";
import type { EventRecord } from "@/types/event";

const PAYMENT_PROVIDERS = ["STRIPE", "PAYSTACK", "FLUTTERWAVE", "MANUAL"] as const;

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

function sessionLabel(booking: BookingRecord, event?: EventRecord) {
  const session = event?.sessions?.find((item) => item.id === booking.sessionId);
  if (!session) {
    return booking.sessionId;
  }

  return session.name || new Date(session.startsAt).toLocaleString();
}

export function AccountOrdersPage() {
  const { user, isAuthenticated, isHydrated } = useAuthStore();
  const {
    bookings,
    booking,
    isLoading,
    error,
    loadBookings,
    loadBooking,
  } = useBookings();
  const {
    paymentIntent,
    isLoading: isPaymentsLoading,
    error: paymentsError,
    createIntent,
  } = usePayments();

  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const [provider, setProvider] = useState<(typeof PAYMENT_PROVIDERS)[number]>("STRIPE");
  const [eventMap, setEventMap] = useState<Record<string, EventRecord>>({});
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!isHydrated || !isAuthenticated || !user?.id) {
      return;
    }

    void loadBookings({ userId: user.id }).catch(() => undefined);
  }, [isHydrated, isAuthenticated, user?.id, loadBookings]);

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

  useEffect(() => {
    if (!bookings.length) {
      return;
    }

    const uniqueEventIds = [...new Set(bookings.map((item) => item.eventId))];

    void Promise.all(
      uniqueEventIds.map(async (eventId) => {
        try {
          const event = await eventService.findOne(eventId);
          return [eventId, event] as const;
        } catch {
          return null;
        }
      }),
    ).then((results) => {
      const nextMap: Record<string, EventRecord> = {};

      results.forEach((entry) => {
        if (!entry) {
          return;
        }

        nextMap[entry[0]] = entry[1];
      });

      setEventMap(nextMap);
    });
  }, [bookings]);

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
    const spent = bookings.reduce((sum, item) => sum + Number(item.totalAmount ?? 0), 0);

    return {
      total: bookings.length,
      confirmed: bookings.filter((item) => item.status === "CONFIRMED").length,
      pending: bookings.filter((item) => item.status === "PENDING_PAYMENT").length,
      spent,
    };
  }, [bookings]);

  async function handleRetryPayment() {
    if (!selectedBooking) {
      return;
    }

    setMessage("");

    try {
      await createIntent({
        bookingId: selectedBooking.id,
        provider,
      });
      await loadBooking(selectedBooking.id);
      setMessage("A fresh payment intent has been created for this order.");
    } catch {
      // handled by hook state
    }
  }

  if (!isHydrated || !isAuthenticated) {
    return (
      <div className="rounded-[24px] border border-dashed border-slate-200 bg-slate-50 px-5 py-10 text-center">
        <p className="text-base font-semibold text-slate-950">Sign in to view orders</p>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Your booking history, payment state, and ticket ownership timeline will appear here once your account session is active.
        </p>
        <Link
          href="/login?next=%2FmyAccount%2Fmanage%2Forders"
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          Continue to login
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricTile label="Orders" value={String(metrics.total)} helper="All recorded bookings" />
        <MetricTile label="Confirmed" value={String(metrics.confirmed)} helper="Ready tickets" />
        <MetricTile label="Pending" value={String(metrics.pending)} helper="Awaiting payment" />
        <MetricTile
          label="Total spent"
          value={formatMoney(metrics.spent, bookings[0]?.currency || "USD")}
          helper="Gross order value"
        />
      </div>

      {(message || error || paymentsError) ? (
        <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
          {message || error || paymentsError}
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[0.94fr_1.06fr]">
        <section className="overflow-hidden rounded-[26px] border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-5 py-4">
            <p className="text-sm font-semibold text-slate-950">Order History</p>
            <p className="mt-1 text-sm text-slate-500">
              Track purchases, booking status, and payment readiness.
            </p>
          </div>

          <div className="p-5">
            {isLoading && !bookings.length ? (
              <EmptyState
                title="Loading orders"
                text="Your purchase history is being prepared."
              />
            ) : bookings.length ? (
              <div className="space-y-3">
                {bookings.map((item) => {
                  const event = eventMap[item.eventId];

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedBookingId(item.id);
                        setMessage("");
                      }}
                      className={cx(
                        "w-full rounded-[22px] border px-4 py-4 text-left transition",
                        selectedBookingId === item.id
                          ? "border-[#6d28ff]/30 bg-[#f7f2ff]"
                          : "border-slate-200 bg-slate-50 hover:border-slate-300 hover:bg-white",
                      )}
                    >
                      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                        <div>
                          <p className="text-sm font-semibold text-slate-950">
                            {event?.title || "Event pending"}
                          </p>
                          <p className="mt-1 text-sm text-slate-500">{item.bookingNumber}</p>
                          <p className="mt-1 text-sm text-slate-500">
                            {sessionLabel(item, event)}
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
                          <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                            {formatMoney(item.totalAmount, item.currency)}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                title="No orders yet"
                text="Checkout confirmations, pending payments, and completed purchases will appear here."
              />
            )}
          </div>
        </section>

        <section className="overflow-hidden rounded-[26px] border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-5 py-4">
            <p className="text-sm font-semibold text-slate-950">Order Detail</p>
            <p className="mt-1 text-sm text-slate-500">
              Drill into seats, payment state, and event timing.
            </p>
          </div>

          <div className="p-5">
            {selectedBooking ? (
              <div className="space-y-5">
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                  <MiniInfo
                    icon={<ReceiptText className="h-4 w-4" />}
                    label="Order"
                    value={selectedBooking.bookingNumber}
                  />
                  <MiniInfo
                    icon={<CalendarClock className="h-4 w-4" />}
                    label="Session"
                    value={sessionLabel(selectedBooking, eventMap[selectedBooking.eventId])}
                  />
                  <MiniInfo
                    icon={<CreditCard className="h-4 w-4" />}
                    label="Total"
                    value={formatMoney(selectedBooking.totalAmount, selectedBooking.currency)}
                  />
                  <MiniInfo
                    icon={<Sparkles className="h-4 w-4" />}
                    label="Status"
                    value={selectedBooking.status.replaceAll("_", " ")}
                  />
                </div>

                <DetailCard
                  title="Buyer"
                  description="Identity attached to this order."
                >
                  <DetailRow label="Name" value={selectedBooking.customerName || "Not supplied"} />
                  <DetailRow label="Email" value={selectedBooking.customerEmail || "Not supplied"} />
                  <DetailRow label="Phone" value={selectedBooking.customerPhone || "Not supplied"} />
                </DetailCard>

                <DetailCard
                  title="Tickets"
                  description="Line items and assigned seats."
                >
                  <div className="space-y-3">
                    {selectedBooking.items?.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-[18px] border border-slate-200 bg-slate-50 px-4 py-4"
                      >
                        <p className="text-sm font-semibold text-slate-950">
                          Ticket type {item.ticketTypeId}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {item.quantity} x {formatMoney(item.unitPrice, selectedBooking.currency)}
                        </p>
                      </div>
                    ))}
                    {!selectedBooking.items?.length ? (
                      <EmptyState title="No line items" text="Order line items were not returned for this booking." compact />
                    ) : null}
                  </div>

                  {selectedBooking.bookedSeats?.length ? (
                    <div className="mt-4 space-y-3">
                      {selectedBooking.bookedSeats.map((seat) => (
                        <div
                          key={seat.id}
                          className="rounded-[18px] border border-slate-200 bg-white px-4 py-4"
                        >
                          <p className="text-sm font-semibold text-slate-950">
                            {seat.sectionName || "Section"} {seat.rowLabel ? `- Row ${seat.rowLabel}` : ""}
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            Seat {seat.seatLabel || seat.sessionSeatInventoryId}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </DetailCard>

                <DetailCard
                  title="Payment"
                  description="Current payment intents and retry controls."
                >
                  {selectedBooking.status === "PENDING_PAYMENT" ? (
                    <div className="grid gap-3 md:grid-cols-[1fr_auto]">
                      <select
                        value={provider}
                        onChange={(event) =>
                          setProvider(
                            event.target.value as (typeof PAYMENT_PROVIDERS)[number],
                          )
                        }
                        className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#6d28ff]"
                      >
                        {PAYMENT_PROVIDERS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => void handleRetryPayment()}
                        disabled={isPaymentsLoading}
                        className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#6d28ff] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#5b21d9] disabled:opacity-50"
                      >
                        <CreditCard className="h-4 w-4" />
                        Retry payment
                      </button>
                    </div>
                  ) : null}

                  {paymentIntent?.bookingId === selectedBooking.id ? (
                    <div className="mt-4 rounded-[18px] border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm text-emerald-700">
                      Payment intent created for {paymentIntent.provider}. Follow the checkout link if available.
                    </div>
                  ) : null}

                  <div className="mt-4 space-y-3">
                    {selectedBooking.paymentIntents?.map((intent) => (
                      <div
                        key={intent.id}
                        className="rounded-[18px] border border-slate-200 bg-slate-50 px-4 py-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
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
                            className="mt-3 inline-flex text-sm font-semibold text-[#6d28ff] hover:text-[#5b21d9]"
                          >
                            Open payment checkout
                          </a>
                        ) : null}
                      </div>
                    ))}
                    {!selectedBooking.paymentIntents?.length ? (
                      <EmptyState title="No payment intents yet" text="Payment activity will appear here as it is created." compact />
                    ) : null}
                  </div>
                </DetailCard>
              </div>
            ) : (
              <EmptyState
                title="Select an order"
                text="Choose an order from the left to inspect its tickets, seats, and payment status."
              />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function MetricTile({
  label,
  value,
  helper,
}: {
  label: string;
  value: string;
  helper: string;
}) {
  return (
    <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-5 py-5">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
        {label}
      </p>
      <p className="mt-3 text-[28px] font-semibold tracking-[-0.04em] text-slate-950">
        {value}
      </p>
      <p className="mt-2 text-sm text-slate-500">{helper}</p>
    </div>
  );
}

function MiniInfo({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-4">
      <div className="flex items-center gap-2 text-slate-500">
        {icon}
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em]">
          {label}
        </span>
      </div>
      <p className="mt-2 text-sm font-semibold text-slate-950">{value}</p>
    </div>
  );
}

function DetailCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-[24px] border border-slate-200 bg-white">
      <div className="border-b border-slate-100 px-5 py-4">
        <p className="text-sm font-semibold text-slate-950">{title}</p>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>
      <div className="px-5 py-5">{children}</div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-[18px] bg-slate-50 px-4 py-3">
      <span className="text-sm text-slate-500">{label}</span>
      <span className="text-sm font-semibold text-slate-950">{value}</span>
    </div>
  );
}

function EmptyState({
  title,
  text,
  compact = false,
}: {
  title: string;
  text: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cx(
        "rounded-[22px] border border-dashed border-slate-200 bg-slate-50 text-center",
        compact ? "px-4 py-6" : "px-5 py-10",
      )}
    >
      <p className="text-sm font-semibold text-slate-950">{title}</p>
      <p className="mt-2 text-sm leading-6 text-slate-500">{text}</p>
    </div>
  );
}
