"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  Lock,
  MapPin,
  Percent,
  Sparkles,
  Ticket,
  TimerReset,
  UserRound,
} from "lucide-react";

import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { useBookings } from "@/hooks/use-bookings";
import { useEvents } from "@/hooks/use-events";
import { usePayments } from "@/hooks/use-payments";
import { usePromotions } from "@/hooks/use-promotions";
import { useSeatmaps } from "@/hooks/use-seatmaps";
import { useTicketing } from "@/hooks/use-ticketing";
import { navigationItems } from "@/lib/data";
import { useAuthStore } from "@/store/use-auth-store";
import type { EventSessionRecord } from "@/types/event";
import type { SessionSeatInventoryRecord } from "@/types/seatmap";
import type { TicketTypeRecord } from "@/types/ticketing";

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

function eventLocationLabel(input: {
  isOnline?: boolean;
  cityName?: string | null;
  stateCode?: string | null;
  countryCode?: string | null;
}) {
  if (input.isOnline) {
    return "Online event";
  }

  return [input.cityName, input.stateCode, input.countryCode].filter(Boolean).join(", ") || "Location pending";
}

function sessionLabel(session: EventSessionRecord) {
  return session.name || new Date(session.startsAt).toLocaleString();
}

function ticketNeedsSeatSelection(ticketType: TicketTypeRecord) {
  return (
    ticketType.requiresSeatSelection === true ||
    ticketType.inventoryMode === "RESERVED_SEATING" ||
    ticketType.inventoryMode === "HYBRID"
  );
}

function seatLabel(seat: SessionSeatInventoryRecord) {
  const section = seat.venueSeat?.section?.name || "Section";
  const row = seat.venueSeat?.row?.name ? `Row ${seat.venueSeat.row.name}` : null;
  const label = seat.venueSeat?.label || seat.venueSeat?.seatNumber || seat.id;

  return [section, row, label].filter(Boolean).join(" - ");
}

function loginHref(eventId?: string, sessionId?: string) {
  const params = new URLSearchParams();
  if (eventId) {
    params.set("eventId", eventId);
  }
  if (sessionId) {
    params.set("sessionId", sessionId);
  }

  const next = `/checkout${params.toString() ? `?${params.toString()}` : ""}`;
  return `/login?next=${encodeURIComponent(next)}`;
}

export function CheckoutPage() {
  const searchParams = useSearchParams();
  const initialEventId = searchParams.get("eventId") ?? "";
  const initialSessionId = searchParams.get("sessionId") ?? "";

  const {
    events,
    event,
    isLoading: isEventsLoading,
    error: eventsError,
    loadEvents,
    loadEvent,
  } = useEvents();
  const {
    ticketTypes,
    isLoading: isTicketingLoading,
    error: ticketingError,
    loadTicketTypes,
  } = useTicketing();
  const {
    inventory,
    lastHoldResult,
    isLoading: isSeatmapsLoading,
    error: seatmapsError,
    loadInventory,
    holdSeats,
  } = useSeatmaps();
  const {
    booking,
    isLoading: isBookingsLoading,
    error: bookingsError,
    createBooking,
  } = useBookings();
  const {
    paymentIntent,
    isLoading: isPaymentsLoading,
    error: paymentsError,
    createIntent,
  } = usePayments();
  const {
    lastValidation,
    isLoading: isPromotionsLoading,
    error: promotionsError,
    quotePromotion,
  } = usePromotions();
  const { user, isAuthenticated, isHydrated } = useAuthStore();

  const [selectedEventId, setSelectedEventId] = useState(initialEventId);
  const [selectedSessionId, setSelectedSessionId] = useState(initialSessionId);
  const [quantities, setQuantities] = useState<Record<string, string>>({});
  const [selectedSeatsByTicket, setSelectedSeatsByTicket] = useState<Record<string, string[]>>({});
  const [activeSeatTicketTypeId, setActiveSeatTicketTypeId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [provider, setProvider] = useState<(typeof PAYMENT_PROVIDERS)[number]>("STRIPE");
  const [promotionCode, setPromotionCode] = useState("");
  const [checkoutMessage, setCheckoutMessage] = useState("");

  useEffect(() => {
    void loadEvents({ pageSize: 24, upcomingOnly: true }).catch(() => undefined);
  }, [loadEvents]);

  useEffect(() => {
    if (!selectedEventId && initialEventId) {
      setSelectedEventId(initialEventId);
    }
  }, [initialEventId, selectedEventId]);

  useEffect(() => {
    if (!selectedEventId && events.length) {
      setSelectedEventId(events[0].id);
    }
  }, [events, selectedEventId]);

  useEffect(() => {
    if (!selectedEventId) {
      return;
    }

    setCheckoutMessage("");
    setQuantities({});
    setSelectedSeatsByTicket({});
    setActiveSeatTicketTypeId("");
    setPromotionCode("");
    void loadEvent(selectedEventId).catch(() => undefined);
  }, [selectedEventId, loadEvent]);

  useEffect(() => {
    if (!event) {
      return;
    }

    if (!selectedSessionId || !event.sessions.some((session) => session.id === selectedSessionId)) {
      setSelectedSessionId(event.sessions[0]?.id ?? "");
    }
  }, [event, selectedSessionId]);

  useEffect(() => {
    const profileName = [user?.profile?.firstName, user?.profile?.lastName]
      .filter(Boolean)
      .join(" ")
      .trim();

    setCustomerName((prev) => prev || user?.profile?.displayName || profileName || user?.username || "");
    setCustomerEmail((prev) => prev || user?.email || "");
  }, [user]);

  useEffect(() => {
    if (!selectedEventId || !isHydrated || !isAuthenticated) {
      return;
    }

    void loadTicketTypes(selectedEventId).catch(() => undefined);
  }, [selectedEventId, isHydrated, isAuthenticated, loadTicketTypes]);

  const reservedTicketTypes = useMemo(
    () => ticketTypes.filter((ticketType) => ticketNeedsSeatSelection(ticketType)),
    [ticketTypes],
  );

  useEffect(() => {
    if (!reservedTicketTypes.length) {
      setActiveSeatTicketTypeId("");
      return;
    }

    if (
      !activeSeatTicketTypeId ||
      !reservedTicketTypes.some((ticketType) => ticketType.id === activeSeatTicketTypeId)
    ) {
      setActiveSeatTicketTypeId(reservedTicketTypes[0].id);
    }
  }, [reservedTicketTypes, activeSeatTicketTypeId]);

  useEffect(() => {
    if (
      !selectedSessionId ||
      !isHydrated ||
      !isAuthenticated ||
      !reservedTicketTypes.length
    ) {
      return;
    }

    void loadInventory(selectedSessionId).catch(() => undefined);
  }, [
    selectedSessionId,
    isHydrated,
    isAuthenticated,
    reservedTicketTypes.length,
    loadInventory,
  ]);

  const checkoutItems = useMemo(
    () =>
      ticketTypes
        .map((ticketType) => {
          const quantity = Number(quantities[ticketType.id] ?? 0);
          if (!quantity || Number.isNaN(quantity) || quantity < 1) {
            return null;
          }

          return {
            ticketType,
            quantity,
            total: Number(ticketType.basePrice) * quantity,
          };
        })
        .filter(Boolean) as Array<{
        ticketType: TicketTypeRecord;
        quantity: number;
        total: number;
      }>,
    [ticketTypes, quantities],
  );

  const subtotal = useMemo(
    () => checkoutItems.reduce((sum, item) => sum + item.total, 0),
    [checkoutItems],
  );

  const quoteTotal =
    lastValidation?.valid && checkoutItems.length
      ? Number(lastValidation.total)
      : subtotal;

  const quoteDiscount =
    lastValidation?.valid && checkoutItems.length
      ? Number(lastValidation.discountAmount)
      : 0;

  const allSelectedSeatIds = useMemo(
    () => Object.values(selectedSeatsByTicket).flat(),
    [selectedSeatsByTicket],
  );

  const activeSeatSelections = activeSeatTicketTypeId
    ? selectedSeatsByTicket[activeSeatTicketTypeId] ?? []
    : [];

  const activeSeatQuantity = Number(quantities[activeSeatTicketTypeId] ?? 0);

  function updateQuantity(ticketTypeId: string, next: string) {
    setQuantities((prev) => ({
      ...prev,
      [ticketTypeId]: next,
    }));

    setSelectedSeatsByTicket((prev) => {
      const currentSeats = prev[ticketTypeId] ?? [];
      const quantity = Number(next || 0);
      if (!quantity || quantity < currentSeats.length) {
        return {
          ...prev,
          [ticketTypeId]: currentSeats.slice(0, Math.max(quantity, 0)),
        };
      }

      return prev;
    });
  }

  function toggleSeat(seatId: string) {
    if (!activeSeatTicketTypeId) {
      return;
    }

    const selectedByOtherTicket = Object.entries(selectedSeatsByTicket).some(
      ([ticketTypeId, seatIds]) =>
        ticketTypeId !== activeSeatTicketTypeId && seatIds.includes(seatId),
    );

    if (selectedByOtherTicket) {
      setCheckoutMessage("That seat is already assigned to another ticket selection.");
      return;
    }

    setCheckoutMessage("");

    setSelectedSeatsByTicket((prev) => {
      const current = prev[activeSeatTicketTypeId] ?? [];

      if (current.includes(seatId)) {
        return {
          ...prev,
          [activeSeatTicketTypeId]: current.filter((item) => item !== seatId),
        };
      }

      if (activeSeatQuantity > 0 && current.length >= activeSeatQuantity) {
        return prev;
      }

      return {
        ...prev,
        [activeSeatTicketTypeId]: [...current, seatId],
      };
    });
  }

  async function handleApplyPromotion() {
    if (!event?.workspaceId) {
      setCheckoutMessage("This event does not expose workspace-aware promotions yet.");
      return;
    }

    if (!checkoutItems.length) {
      setCheckoutMessage("Choose at least one ticket before applying a promotion.");
      return;
    }

    setCheckoutMessage("");

    try {
      await quotePromotion({
        workspaceId: event.workspaceId,
        eventId: event.id,
        code: promotionCode.trim() || undefined,
        items: checkoutItems.map((item) => ({
          ticketTypeId: item.ticketType.id,
          quantity: item.quantity,
        })),
      });
    } catch {
      // hook state surfaces the message
    }
  }

  async function handleHoldSeats() {
    if (!event || !selectedSessionId || !allSelectedSeatIds.length) {
      return;
    }

    setCheckoutMessage("");

    try {
      await holdSeats({
        eventId: event.id,
        sessionId: selectedSessionId,
        sessionSeatInventoryIds: allSelectedSeatIds,
      });
      setCheckoutMessage("Selected seats are now held for this booking flow.");
    } catch {
      // handled by hook state
    }
  }

  async function handleCreateBooking() {
    if (!event) {
      return;
    }

    if (!isHydrated || !isAuthenticated) {
      setCheckoutMessage("Sign in to create a booking.");
      return;
    }

    if (!selectedSessionId) {
      setCheckoutMessage("Choose a session before continuing.");
      return;
    }

    if (!checkoutItems.length) {
      setCheckoutMessage("Choose at least one ticket before continuing.");
      return;
    }

    for (const item of checkoutItems) {
      if (ticketNeedsSeatSelection(item.ticketType)) {
        const seatIds = selectedSeatsByTicket[item.ticketType.id] ?? [];
        if (seatIds.length !== item.quantity) {
          setCheckoutMessage(
            `Select exactly ${item.quantity} seats for ${item.ticketType.name}.`,
          );
          return;
        }
      }
    }

    setCheckoutMessage("");

    try {
      await createBooking({
        eventId: event.id,
        sessionId: selectedSessionId,
        customerEmail: customerEmail || undefined,
        customerName: customerName || undefined,
        customerPhone: customerPhone || undefined,
        items: checkoutItems.map((item) => ({
          ticketTypeId: item.ticketType.id,
          quantity: String(item.quantity),
          seatInventoryIds:
            selectedSeatsByTicket[item.ticketType.id]?.length
              ? selectedSeatsByTicket[item.ticketType.id]
              : undefined,
        })),
      });
      setCheckoutMessage("Booking created. Continue to payment to complete checkout.");
    } catch {
      // handled by hook state
    }
  }

  async function handleCreatePaymentIntent() {
    if (!booking) {
      return;
    }

    setCheckoutMessage("");

    try {
      await createIntent({
        bookingId: booking.id,
        provider,
      });
      setCheckoutMessage("Payment intent created. Continue to the checkout link.");
    } catch {
      // handled by hook state
    }
  }

  return (
    <div className="min-h-screen bg-white text-slate-950 antialiased">
      <Header navigation={navigationItems} />

      <main className="bg-[linear-gradient(180deg,#f7f8fc_0%,#ffffff_24%,#f7f5ff_100%)]">
        <section className="border-b border-slate-200/80 bg-white/80 backdrop-blur-xl">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:px-8">
            <div className="grid gap-8 xl:grid-cols-[1.08fr_0.92fr]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6D28FF]">
                  Checkout Studio
                </p>
                <h1 className="mt-3 text-4xl font-semibold tracking-[-0.05em] text-slate-950 md:text-5xl">
                  Premium event checkout built for confidence, speed, and control.
                </h1>
                <p className="mt-4 max-w-2xl text-base leading-8 text-slate-600">
                  Choose an event, lock the right session and tickets, validate promotions,
                  and move seamlessly into payment with a stronger, more trusted purchase flow.
                </p>

                <div className="mt-8 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-[26px] border border-slate-200 bg-white px-5 py-5 shadow-[0_14px_40px_rgba(15,23,42,0.05)]">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
                      Public events
                    </p>
                    <p className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950">
                      {events.length}
                    </p>
                  </div>
                  <div className="rounded-[26px] border border-slate-200 bg-white px-5 py-5 shadow-[0_14px_40px_rgba(15,23,42,0.05)]">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
                      Tickets selected
                    </p>
                    <p className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950">
                      {checkoutItems.reduce((sum, item) => sum + item.quantity, 0)}
                    </p>
                  </div>
                  <div className="rounded-[26px] border border-slate-200 bg-white px-5 py-5 shadow-[0_14px_40px_rgba(15,23,42,0.05)]">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
                      Total due
                    </p>
                    <p className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950">
                      {formatMoney(quoteTotal, event?.currency || "USD")}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-[34px] border border-[rgba(109,40,255,0.12)] bg-[linear-gradient(145deg,#ffffff_0%,#f8f4ff_100%)] p-6 shadow-[0_22px_70px_rgba(109,40,255,0.10)]">
                <div className="rounded-[28px] bg-[linear-gradient(135deg,#6D28FF_0%,#3B82F6_100%)] px-6 py-6 text-white">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/70">
                        Purchase summary
                      </p>
                      <p className="mt-2 text-2xl font-semibold tracking-[-0.04em]">
                        {event?.title || "Choose an event to begin"}
                      </p>
                    </div>
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/14 backdrop-blur-sm">
                      <Sparkles className="h-5 w-5" />
                    </span>
                  </div>

                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-[22px] bg-white/12 px-4 py-4">
                      <div className="flex items-center gap-2 text-white/76">
                        <MapPin className="h-4 w-4" />
                        <span className="text-xs font-semibold uppercase tracking-[0.14em]">
                          Location
                        </span>
                      </div>
                      <p className="mt-2 text-sm font-semibold text-white">
                        {event ? eventLocationLabel(event) : "Select event"}
                      </p>
                    </div>
                    <div className="rounded-[22px] bg-white/12 px-4 py-4">
                      <div className="flex items-center gap-2 text-white/76">
                        <CalendarClock className="h-4 w-4" />
                        <span className="text-xs font-semibold uppercase tracking-[0.14em]">
                          Session
                        </span>
                      </div>
                      <p className="mt-2 text-sm font-semibold text-white">
                        {event?.sessions.find((item) => item.id === selectedSessionId)
                          ? sessionLabel(
                              event.sessions.find((item) => item.id === selectedSessionId)!,
                            )
                          : "Choose session"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 rounded-[26px] border border-slate-200 bg-white px-5 py-5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-slate-950">
                      Account readiness
                    </p>
                    {isHydrated && isAuthenticated ? (
                      <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Signed in
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-amber-700">
                        <Lock className="h-3.5 w-3.5" />
                        Sign-in needed
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Booking creation, protected ticket retrieval, seat inventory, and payment
                    intent generation currently depend on authenticated API access.
                  </p>
                  {!isAuthenticated ? (
                    <Link
                      href={loginHref(selectedEventId, selectedSessionId)}
                      className="mt-4 inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
                    >
                      Sign in to continue
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:px-8">
          <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
            <div className="space-y-6">
              <section className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-[0_16px_40px_rgba(15,23,42,0.05)]">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-lg font-semibold tracking-[-0.03em] text-slate-950">
                      1. Choose Event
                    </p>
                    <p className="mt-1 text-sm leading-6 text-slate-500">
                      Start with an event and session so pricing and inventory can align.
                    </p>
                  </div>
                </div>

                {eventsError ? (
                  <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                    {eventsError}
                  </div>
                ) : null}

                <div className="mt-5 grid gap-4 lg:grid-cols-2">
                  {events.map((item) => {
                    const active = item.id === selectedEventId;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedEventId(item.id)}
                        className={cx(
                          "rounded-[24px] border px-5 py-5 text-left transition",
                          active
                            ? "border-[#6D28FF]/35 bg-[#faf7ff] shadow-[0_12px_30px_rgba(109,40,255,0.08)]"
                            : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50",
                        )}
                      >
                        <p className="text-base font-semibold text-slate-950">
                          {item.title}
                        </p>
                        <p className="mt-2 text-sm text-slate-500">
                          {eventLocationLabel(item)}
                        </p>
                        <div className="mt-4 flex flex-wrap gap-2">
                          <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                            {item.visibility}
                          </span>
                          <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                            {item.seatingMode}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {event?.sessions?.length ? (
                  <div className="mt-6">
                    <p className="text-sm font-semibold text-slate-950">Available sessions</p>
                    <div className="mt-3 grid gap-3 md:grid-cols-2">
                      {event.sessions.map((session) => (
                        <button
                          key={session.id}
                          type="button"
                          onClick={() => setSelectedSessionId(session.id)}
                          className={cx(
                            "rounded-[22px] border px-4 py-4 text-left transition",
                            selectedSessionId === session.id
                              ? "border-[#6D28FF]/35 bg-[#faf7ff]"
                              : "border-slate-200 bg-slate-50 hover:bg-white",
                          )}
                        >
                          <p className="text-sm font-semibold text-slate-950">
                            {sessionLabel(session)}
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            {new Date(session.startsAt).toLocaleString()}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </section>

              <section className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-[0_16px_40px_rgba(15,23,42,0.05)]">
                <div>
                  <p className="text-lg font-semibold tracking-[-0.03em] text-slate-950">
                    2. Select Tickets
                  </p>
                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    Build your mix, then move into seat assignment where the event format requires it.
                  </p>
                </div>

                {(ticketingError || (!isAuthenticated && event)) ? (
                  <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                    {ticketingError ||
                      "Ticket type retrieval is currently protected. Sign in with access to continue the live checkout flow."}
                  </div>
                ) : null}

                <div className="mt-5 space-y-4">
                  {ticketTypes.length ? (
                    ticketTypes.map((ticketType) => {
                      const quantity = quantities[ticketType.id] ?? "";
                      const requiresSeats = ticketNeedsSeatSelection(ticketType);
                      const selectedSeats = selectedSeatsByTicket[ticketType.id] ?? [];

                      return (
                        <div
                          key={ticketType.id}
                          className="rounded-[24px] border border-slate-200 bg-slate-50 px-5 py-5"
                        >
                          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                            <div>
                              <p className="text-base font-semibold text-slate-950">
                                {ticketType.name}
                              </p>
                              <p className="mt-2 text-sm text-slate-500">
                                {ticketType.description || "Standard ticket inventory for this event."}
                              </p>
                              <div className="mt-3 flex flex-wrap gap-2">
                                <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                                  {ticketType.inventoryMode || "GENERAL_ADMISSION"}
                                </span>
                                {requiresSeats ? (
                                  <span className="rounded-full bg-[#F4EEFF] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6D28FF]">
                                    Seat selection required
                                  </span>
                                ) : null}
                              </div>
                            </div>

                            <div className="grid w-full gap-3 sm:w-auto sm:grid-cols-[140px_auto]">
                              <div className="rounded-[20px] border border-slate-200 bg-white px-4 py-4 text-center">
                                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
                                  Price
                                </p>
                                <p className="mt-2 text-lg font-semibold text-slate-950">
                                  {formatMoney(ticketType.basePrice, ticketType.currency)}
                                </p>
                              </div>
                              <input
                                type="number"
                                min="0"
                                value={quantity}
                                onChange={(input) => updateQuantity(ticketType.id, input.target.value)}
                                placeholder="Qty"
                                className="rounded-[20px] border border-slate-300 bg-white px-4 py-4 text-sm outline-none transition focus:border-[#6D28FF]"
                              />
                            </div>
                          </div>

                          {requiresSeats && Number(quantity || 0) > 0 ? (
                            <div className="mt-4 flex items-center justify-between gap-3 rounded-[20px] border border-[#6D28FF]/15 bg-white px-4 py-4">
                              <div>
                                <p className="text-sm font-semibold text-slate-950">
                                  {selectedSeats.length} of {quantity} seats assigned
                                </p>
                                <p className="mt-1 text-sm text-slate-500">
                                  Choose this ticket type in the seat picker to complete seat assignment.
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => setActiveSeatTicketTypeId(ticketType.id)}
                                className={cx(
                                  "rounded-full px-4 py-2.5 text-sm font-semibold transition",
                                  activeSeatTicketTypeId === ticketType.id
                                    ? "bg-[#6D28FF] text-white"
                                    : "border border-slate-200 bg-white text-slate-700 hover:border-[#6D28FF]/25 hover:text-[#6D28FF]",
                                )}
                              >
                                Select seats
                              </button>
                            </div>
                          ) : null}
                        </div>
                      );
                    })
                  ) : (
                    <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
                      {isTicketingLoading || isEventsLoading
                        ? "Loading ticket inventory..."
                        : "No ticket types are currently available for checkout."}
                    </div>
                  )}
                </div>
              </section>

              <section className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-[0_16px_40px_rgba(15,23,42,0.05)]">
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div>
                    <p className="text-lg font-semibold tracking-[-0.03em] text-slate-950">
                      3. Seat Selection
                    </p>
                    <p className="mt-1 text-sm leading-6 text-slate-500">
                      Assign seats to reserved or hybrid tickets and optionally hold them before booking.
                    </p>
                  </div>
                  {allSelectedSeatIds.length ? (
                    <button
                      type="button"
                      onClick={() => void handleHoldSeats()}
                      disabled={!isAuthenticated || isSeatmapsLoading}
                      className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-[#6D28FF]/30 hover:text-[#6D28FF] disabled:opacity-50"
                    >
                      <TimerReset className="h-4 w-4" />
                      Hold selected seats
                    </button>
                  ) : null}
                </div>

                {(seatmapsError || (!isAuthenticated && reservedTicketTypes.length > 0)) ? (
                  <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                    {seatmapsError ||
                      "Seat inventory is protected right now. Sign in with access to load and hold live seats."}
                  </div>
                ) : null}

                {lastHoldResult ? (
                  <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                    Seats held until {new Date(lastHoldResult.expiresAt).toLocaleString()}.
                  </div>
                ) : null}

                {reservedTicketTypes.length ? (
                  <>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {reservedTicketTypes.map((ticketType) => (
                        <button
                          key={ticketType.id}
                          type="button"
                          onClick={() => setActiveSeatTicketTypeId(ticketType.id)}
                          className={cx(
                            "rounded-full px-4 py-2.5 text-sm font-semibold transition",
                            activeSeatTicketTypeId === ticketType.id
                              ? "bg-[#6D28FF] text-white"
                              : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
                          )}
                        >
                          {ticketType.name}
                        </button>
                      ))}
                    </div>

                    <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                      {inventory
                        .filter((seat) => seat.status === "AVAILABLE" || seat.status === "HELD")
                        .map((seat) => {
                          const selected = activeSeatSelections.includes(seat.id);
                          const claimedElsewhere =
                            !selected && allSelectedSeatIds.includes(seat.id);

                          return (
                            <button
                              key={seat.id}
                              type="button"
                              onClick={() => toggleSeat(seat.id)}
                              disabled={claimedElsewhere}
                              className={cx(
                                "rounded-[22px] border px-4 py-4 text-left transition",
                                selected
                                  ? "border-[#6D28FF]/35 bg-[#faf7ff]"
                                  : claimedElsewhere
                                    ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                                    : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50",
                              )}
                            >
                              <p className="text-sm font-semibold text-slate-950">
                                {seatLabel(seat)}
                              </p>
                              <p className="mt-1 text-sm text-slate-500">{seat.status}</p>
                            </button>
                          );
                        })}
                    </div>

                    {!inventory.length ? (
                      <div className="mt-5 rounded-[24px] border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
                        {isSeatmapsLoading
                          ? "Loading seat inventory..."
                          : "No seat inventory is available for this session yet."}
                      </div>
                    ) : null}
                  </>
                ) : (
                  <div className="mt-5 rounded-[24px] border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
                    This event uses general admission checkout, so no seat selection is required.
                  </div>
                )}
              </section>

              <section className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-[0_16px_40px_rgba(15,23,42,0.05)]">
                <div>
                  <p className="text-lg font-semibold tracking-[-0.03em] text-slate-950">
                    4. Buyer Details
                  </p>
                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    Capture the customer identity attached to the booking.
                  </p>
                </div>

                <div className="mt-5 space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <input
                      value={customerName}
                      onChange={(event) => setCustomerName(event.target.value)}
                      placeholder="Customer name"
                      className="rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
                    />
                    <input
                      value={customerEmail}
                      onChange={(event) => setCustomerEmail(event.target.value)}
                      placeholder="Customer email"
                      className="rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
                    />
                  </div>
                  <input
                    value={customerPhone}
                    onChange={(event) => setCustomerPhone(event.target.value)}
                    placeholder="Customer phone"
                    className="rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
                  />
                </div>
              </section>

              <section className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-[0_16px_40px_rgba(15,23,42,0.05)]">
                <div className="flex items-center gap-2">
                  <Percent className="h-4 w-4 text-[#6D28FF]" />
                  <p className="text-lg font-semibold tracking-[-0.03em] text-slate-950">
                    5. Promotion Quote
                  </p>
                </div>
                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Validate a code or trigger any auto-apply pricing the event workspace exposes.
                </p>

                {(promotionsError || checkoutMessage) ? (
                  <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                    {promotionsError || checkoutMessage}
                  </div>
                ) : null}

                <div className="mt-5 flex gap-3">
                  <input
                    value={promotionCode}
                    onChange={(event) => setPromotionCode(event.target.value.toUpperCase())}
                    placeholder="Promo code"
                    className="min-w-0 flex-1 rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
                  />
                  <button
                    type="button"
                    onClick={() => void handleApplyPromotion()}
                    disabled={isPromotionsLoading}
                    className="inline-flex items-center gap-2 rounded-2xl bg-[#6D28FF] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#5b21d8] disabled:opacity-50"
                  >
                    <Percent className="h-4 w-4" />
                    Apply
                  </button>
                </div>

                {lastValidation ? (
                  <div className="mt-5 rounded-[24px] border border-slate-200 bg-slate-50 px-5 py-5">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-slate-950">
                        {lastValidation.valid ? "Promotion applied" : "Promotion unavailable"}
                      </p>
                      <span
                        className={cx(
                          "rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em]",
                          lastValidation.valid
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700",
                        )}
                      >
                        {lastValidation.valid ? "Valid" : "Unavailable"}
                      </span>
                    </div>
                    {lastValidation.reason ? (
                      <p className="mt-2 text-sm text-slate-500">{lastValidation.reason}</p>
                    ) : null}
                    <div className="mt-4 space-y-2 text-sm text-slate-600">
                      <div className="flex items-center justify-between">
                        <span>Subtotal</span>
                        <span>{formatMoney(lastValidation.subtotal, lastValidation.currency)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Discount</span>
                        <span>-{formatMoney(lastValidation.discountAmount, lastValidation.currency)}</span>
                      </div>
                      <div className="flex items-center justify-between font-semibold text-slate-950">
                        <span>Total</span>
                        <span>{formatMoney(lastValidation.total, lastValidation.currency)}</span>
                      </div>
                    </div>
                  </div>
                ) : null}
              </section>

              <section className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-[0_16px_40px_rgba(15,23,42,0.05)]">
                <div className="flex items-center gap-2">
                  <Ticket className="h-4 w-4 text-[#6D28FF]" />
                  <p className="text-lg font-semibold tracking-[-0.03em] text-slate-950">
                    6. Review and Create Booking
                  </p>
                </div>
                <div className="mt-5 space-y-3">
                  {checkoutItems.length ? (
                    checkoutItems.map((item) => (
                      <div
                        key={item.ticketType.id}
                        className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-sm font-semibold text-slate-950">
                              {item.ticketType.name}
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                              {item.quantity} x {formatMoney(item.ticketType.basePrice, item.ticketType.currency)}
                            </p>
                          </div>
                          <p className="text-sm font-semibold text-slate-950">
                            {formatMoney(item.total, item.ticketType.currency)}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-[22px] border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
                      Your order summary will populate once ticket quantities are selected.
                    </div>
                  )}
                </div>

                {(bookingsError || paymentsError) ? (
                  <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                    {bookingsError || paymentsError}
                  </div>
                ) : null}

                <div className="mt-5 space-y-3 rounded-[24px] border border-slate-200 bg-slate-50 px-5 py-5">
                  <div className="flex items-center justify-between text-sm text-slate-600">
                    <span>Subtotal</span>
                    <span>{formatMoney(subtotal, event?.currency || "USD")}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-slate-600">
                    <span>Discount</span>
                    <span>-{formatMoney(quoteDiscount, event?.currency || "USD")}</span>
                  </div>
                  <div className="flex items-center justify-between text-base font-semibold text-slate-950">
                    <span>Total due</span>
                    <span>{formatMoney(quoteTotal, event?.currency || "USD")}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => void handleCreateBooking()}
                  disabled={isBookingsLoading || !selectedEventId}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#4F8EF7] px-5 py-4 text-base font-semibold text-white shadow-[0_12px_30px_rgba(79,142,247,0.28)] transition hover:bg-[#3f7be0] disabled:opacity-50"
                >
                  <UserRound className="h-4 w-4" />
                  {isBookingsLoading ? "Creating booking..." : "Create booking"}
                </button>

                {booking ? (
                  <div className="mt-5 rounded-[24px] border border-emerald-200 bg-emerald-50 px-5 py-5">
                    <p className="text-sm font-semibold text-emerald-800">
                      Booking created
                    </p>
                    <p className="mt-2 text-sm text-emerald-700">
                      {booking.bookingNumber} is now awaiting payment.
                    </p>

                    <div className="mt-5 grid gap-3 md:grid-cols-[1fr_auto]">
                      <select
                        value={provider}
                        onChange={(event) =>
                          setProvider(
                            event.target.value as (typeof PAYMENT_PROVIDERS)[number],
                          )
                        }
                        className="rounded-2xl border border-emerald-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
                      >
                        {PAYMENT_PROVIDERS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => void handleCreatePaymentIntent()}
                        disabled={isPaymentsLoading}
                        className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
                      >
                        <CreditCard className="h-4 w-4" />
                        {isPaymentsLoading ? "Creating payment..." : "Create payment intent"}
                      </button>
                    </div>

                    {paymentIntent?.checkoutUrl ? (
                      <a
                        href={paymentIntent.checkoutUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-slate-100"
                      >
                        Open payment checkout
                        <ArrowRight className="h-4 w-4" />
                      </a>
                    ) : null}

                    <div className="mt-4 flex flex-wrap gap-3 text-sm">
                      <Link
                        href="/myAccount/manage/orders"
                        className="font-semibold text-emerald-800 hover:text-emerald-900"
                      >
                        View order history
                      </Link>
                      <Link
                        href="/myTickets/sales"
                        className="font-semibold text-emerald-800 hover:text-emerald-900"
                      >
                        Go to tickets area
                      </Link>
                    </div>
                  </div>
                ) : null}
              </section>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
