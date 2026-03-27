"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  BadgeHelp,
  CalendarClock,
  CircleDollarSign,
  CreditCard,
  Headphones,
  Home,
  ListOrdered,
  MoreHorizontal,
  RefreshCw,
  Ticket,
} from "lucide-react";

import { useBookings } from "@/hooks/use-bookings";
import { usePayments } from "@/hooks/use-payments";
import { eventService } from "@/services/event.service";
import { useAuthStore } from "@/store/use-auth-store";
import type { BookingRecord } from "@/types/booking";
import type { EventRecord } from "@/types/event";

const PAYMENT_PROVIDERS = ["STRIPE", "PAYSTACK", "FLUTTERWAVE", "MANUAL"] as const;

const BRAND = {
  primary: "#6D28FF",
};

const sidebarItems = [
  { id: "home", label: "Home", href: "/myTickets", icon: Home, count: null },
  { id: "listings", label: "Listings", href: "/myTickets/listings", icon: ListOrdered, count: 0 },
  { id: "season-tickets", label: "Season Tickets", href: "/myTickets/season-tickets", icon: Ticket, count: 0 },
  { id: "sales", label: "My Tickets", href: "/myTickets/sales", icon: CircleDollarSign, count: null, active: true },
  { id: "faqs", label: "FAQs", href: "/myTickets/faqs", icon: BadgeHelp, count: null },
  { id: "home-site", label: "OmoShow Home", href: "/", icon: Home, count: null },
  { id: "contact", label: "Contact Us", href: "/contact", icon: Headphones, count: null },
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
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "PENDING_PAYMENT":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "CANCELLED":
    case "REFUNDED":
      return "bg-rose-50 text-rose-700 border-rose-200";
    default:
      return "bg-slate-50 text-slate-700 border-slate-200";
  }
}

function resolveSession(booking: BookingRecord, event?: EventRecord) {
  return event?.sessions?.find((item) => item.id === booking.sessionId) ?? null;
}

export function MyTicketsPage() {
  const { user, isAuthenticated, isHydrated } = useAuthStore();
  const { bookings, isLoading, error, loadBookings } = useBookings();
  const {
    paymentIntent,
    isLoading: isPaymentsLoading,
    error: paymentsError,
    createIntent,
  } = usePayments();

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
        if (entry) {
          nextMap[entry[0]] = entry[1];
        }
      });

      setEventMap(nextMap);
    });
  }, [bookings]);

  const confirmedBookings = useMemo(
    () => bookings.filter((item) => item.status === "CONFIRMED" || item.status === "PARTIALLY_REFUNDED"),
    [bookings],
  );
  const pendingBookings = useMemo(
    () => bookings.filter((item) => item.status === "PENDING_PAYMENT"),
    [bookings],
  );

  const now = Date.now();

  const upcomingTickets = useMemo(
    () =>
      confirmedBookings.filter((booking) => {
        const session = resolveSession(booking, eventMap[booking.eventId]);
        return session ? new Date(session.startsAt).getTime() >= now : true;
      }),
    [confirmedBookings, eventMap, now],
  );

  const pastTickets = useMemo(
    () =>
      confirmedBookings.filter((booking) => {
        const session = resolveSession(booking, eventMap[booking.eventId]);
        return session ? new Date(session.startsAt).getTime() < now : false;
      }),
    [confirmedBookings, eventMap, now],
  );

  async function handleRetryPayment(bookingId: string) {
    setMessage("");

    try {
      await createIntent({
        bookingId,
        provider,
      });
      setMessage("Payment retry link created for the selected booking.");
    } catch {
      // surfaced by hook state
    }
  }

  return (
    <section className="min-h-screen bg-[#F8F8FC]">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-xl font-semibold tracking-[-0.04em] text-slate-950">
              Omo<span className="text-[#6D28FF]">Show</span>
            </Link>
            <div className="hidden h-6 w-px bg-slate-200 md:block" />
            <p className="hidden text-sm font-medium text-slate-500 md:block">
              Ticket wallet
            </p>
          </div>

          <button
            type="button"
            aria-label="More options"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50"
          >
            <MoreHorizontal className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="grid gap-6 xl:grid-cols-[300px_minmax(0,1fr)]">
          <aside className="rounded-[28px] border border-slate-200 bg-white p-4 shadow-[0_14px_36px_rgba(15,23,42,0.05)]">
            <div className="space-y-1">
              {sidebarItems.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    className={cx(
                      "flex items-center justify-between gap-3 rounded-2xl px-4 py-3 transition",
                      item.active
                        ? "bg-[#F4EEFF] text-slate-950"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-950",
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full"
                        style={{
                          backgroundColor: item.active ? "#FFFFFF" : "#F8FAFC",
                          color: BRAND.primary,
                        }}
                      >
                        <Icon className="h-4.5 w-4.5" />
                      </span>

                      <span className="truncate text-sm font-medium">{item.label}</span>
                    </div>

                    {typeof item.count === "number" ? (
                      <span className="inline-flex min-w-[28px] items-center justify-center rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-500">
                        {item.count}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          </aside>

          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p
                  className="text-xs font-semibold uppercase tracking-[0.18em]"
                  style={{ color: BRAND.primary }}
                >
                  Buyer access
                </p>
                <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-slate-950">
                  My Tickets
                </h1>
              </div>

              <button
                type="button"
                aria-label="Refresh tickets"
                onClick={() => {
                  if (user?.id) {
                    void loadBookings({ userId: user.id }).catch(() => undefined);
                  }
                }}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-[0_8px_22px_rgba(15,23,42,0.05)] transition hover:text-slate-950"
              >
                <RefreshCw className="h-4.5 w-4.5" />
              </button>
            </div>

            {!isHydrated || !isAuthenticated ? (
              <PanelCard
                title="Sign in required"
                description="Your confirmed tickets, pending payments, and event entry details live here once your account session is active."
              >
                <EmptyState
                  title="Log in to access your ticket wallet"
                  text="Orders and ticket ownership are tied to your authenticated account."
                  actionLabel="Continue to login"
                  actionHref="/login?next=%2FmyTickets%2Fsales"
                />
              </PanelCard>
            ) : (
              <>
                {(message || error || paymentsError) ? (
                  <div className="rounded-[22px] border border-slate-200 bg-white px-5 py-4 text-sm text-slate-700 shadow-[0_10px_30px_rgba(15,23,42,0.04)]">
                    {message || error || paymentsError}
                  </div>
                ) : null}

                <div className="grid gap-5 md:grid-cols-3">
                  <MetricCard label="Upcoming tickets" value={String(upcomingTickets.length)} />
                  <MetricCard label="Pending payment" value={String(pendingBookings.length)} />
                  <MetricCard label="Past events" value={String(pastTickets.length)} />
                </div>

                <PanelCard
                  title="Upcoming tickets"
                  description="Confirmed event access and reserved seats you can rely on."
                >
                  {isLoading && !bookings.length ? (
                    <EmptyState title="Loading ticket wallet" text="Your upcoming inventory is being prepared." />
                  ) : upcomingTickets.length ? (
                    <div className="grid gap-4 lg:grid-cols-2">
                      {upcomingTickets.map((booking) => {
                        const event = eventMap[booking.eventId];
                        const session = resolveSession(booking, event);

                        return (
                          <TicketCard
                            key={booking.id}
                            booking={booking}
                            event={event}
                            sessionLabel={
                              session
                                ? session.name || new Date(session.startsAt).toLocaleString()
                                : booking.sessionId
                            }
                          />
                        );
                      })}
                    </div>
                  ) : (
                    <EmptyState
                      title="No upcoming tickets"
                      text="Once a booking is confirmed, the ticket will appear here with event access details."
                    />
                  )}
                </PanelCard>

                <PanelCard
                  title="Pending checkout"
                  description="Orders still awaiting payment confirmation."
                >
                  {pendingBookings.length ? (
                    <div className="space-y-4">
                      <div className="grid gap-3 md:grid-cols-[1fr_auto]">
                        <select
                          value={provider}
                          onChange={(event) =>
                            setProvider(
                              event.target.value as (typeof PAYMENT_PROVIDERS)[number],
                            )
                          }
                          className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
                        >
                          {PAYMENT_PROVIDERS.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                        {paymentIntent?.checkoutUrl ? (
                          <a
                            href={paymentIntent.checkoutUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                          >
                            <CreditCard className="h-4 w-4" />
                            Open latest checkout
                          </a>
                        ) : null}
                      </div>

                      {pendingBookings.map((booking) => {
                        const event = eventMap[booking.eventId];
                        const session = resolveSession(booking, event);

                        return (
                          <div
                            key={booking.id}
                            className="rounded-[22px] border border-slate-200 bg-slate-50 px-5 py-5"
                          >
                            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                              <div>
                                <p className="text-base font-semibold text-slate-950">
                                  {event?.title || "Event pending"}
                                </p>
                                <p className="mt-1 text-sm text-slate-500">
                                  {session
                                    ? session.name || new Date(session.startsAt).toLocaleString()
                                    : booking.sessionId}
                                </p>
                                <p className="mt-2 text-sm text-slate-500">
                                  {booking.bookingNumber} - {formatMoney(booking.totalAmount, booking.currency)}
                                </p>
                              </div>

                              <div className="flex flex-col items-start gap-3 lg:items-end">
                                <span
                                  className={cx(
                                    "rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em]",
                                    statusTone(booking.status),
                                  )}
                                >
                                  {booking.status.replaceAll("_", " ")}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => void handleRetryPayment(booking.id)}
                                  disabled={isPaymentsLoading}
                                  className="inline-flex items-center gap-2 rounded-2xl bg-[#6D28FF] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5B21D9] disabled:opacity-50"
                                >
                                  <CreditCard className="h-4 w-4" />
                                  Retry payment
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <EmptyState
                      title="No pending payments"
                      text="Orders awaiting payment will appear here with fast retry controls."
                    />
                  )}
                </PanelCard>

                <PanelCard
                  title="Past ticket archive"
                  description="A historical record of tickets tied to completed events."
                >
                  {pastTickets.length ? (
                    <div className="space-y-3">
                      {pastTickets.map((booking) => {
                        const event = eventMap[booking.eventId];
                        const session = resolveSession(booking, event);

                        return (
                          <div
                            key={booking.id}
                            className="rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-4"
                          >
                            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                              <div>
                                <p className="text-sm font-semibold text-slate-950">
                                  {event?.title || "Event pending"}
                                </p>
                                <p className="mt-1 text-sm text-slate-500">
                                  {session
                                    ? session.name || new Date(session.startsAt).toLocaleString()
                                    : booking.sessionId}
                                </p>
                              </div>
                              <span
                                className={cx(
                                  "rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em]",
                                  statusTone(booking.status),
                                )}
                              >
                                {booking.status.replaceAll("_", " ")}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <EmptyState
                      title="No archived tickets"
                      text="Past ticket activity will collect here after confirmed attendance windows pass."
                    />
                  )}
                </PanelCard>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-5 py-5">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
        {value}
      </p>
    </div>
  );
}

function PanelCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_14px_36px_rgba(15,23,42,0.05)]">
      <h3 className="text-xl font-semibold tracking-[-0.03em] text-slate-950">
        {title}
      </h3>
      <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
      <div className="mt-5">{children}</div>
    </div>
  );
}

function TicketCard({
  booking,
  event,
  sessionLabel,
}: {
  booking: BookingRecord;
  event?: EventRecord;
  sessionLabel: string;
}) {
  return (
    <div className="overflow-hidden rounded-[26px] border border-slate-200 bg-white shadow-[0_14px_36px_rgba(15,23,42,0.05)]">
      <div className="bg-[linear-gradient(135deg,#7C3AED_0%,#6D28FF_45%,#3B82F6_100%)] px-5 py-5 text-white">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/70">
              Ticket access
            </p>
            <p className="mt-2 text-xl font-semibold tracking-[-0.03em]">
              {event?.title || "Event pending"}
            </p>
          </div>
          <span
            className={cx(
              "rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em]",
              booking.status === "CONFIRMED"
                ? "border-white/30 bg-white/12 text-white"
                : "border-white/30 bg-white/12 text-white",
            )}
          >
            {booking.status.replaceAll("_", " ")}
          </span>
        </div>
      </div>

      <div className="space-y-3 px-5 py-5">
        <InfoRow icon={<CalendarClock className="h-4 w-4" />} label="Session" value={sessionLabel} />
        <InfoRow icon={<Ticket className="h-4 w-4" />} label="Booking" value={booking.bookingNumber} />
        <InfoRow icon={<CreditCard className="h-4 w-4" />} label="Value" value={formatMoney(booking.totalAmount, booking.currency)} />
      </div>
    </div>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-[18px] bg-slate-50 px-4 py-3">
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#6D28FF] shadow-sm">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
          {label}
        </p>
        <p className="truncate text-sm font-semibold text-slate-950">{value}</p>
      </div>
    </div>
  );
}

function EmptyState({
  title,
  text,
  actionLabel,
  actionHref,
}: {
  title: string;
  text: string;
  actionLabel?: string;
  actionHref?: string;
}) {
  return (
    <div className="rounded-[22px] border border-dashed border-slate-200 bg-slate-50 px-5 py-8 text-center">
      <p className="text-sm font-semibold text-slate-950">{title}</p>
      <p className="mt-2 text-sm leading-6 text-slate-500">{text}</p>
      {actionLabel && actionHref ? (
        <Link
          href={actionHref}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}
