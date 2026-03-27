"use client";

import Link from "next/link";
import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  Loader2,
  ReceiptText,
  RotateCcw,
  Search,
  Sparkles,
  Ticket,
  UserRound,
  Wallet,
  XCircle,
} from "lucide-react";

import { OrganizerShell } from "@/components/organizer/organizer-shell";
import {
  OrganizerPanelCard,
  OrganizerSimpleNotice,
} from "@/components/organizer/organizer-ui";
import { useBookings } from "@/hooks/use-bookings";
import { useEvents } from "@/hooks/use-events";
import { usePayments } from "@/hooks/use-payments";
import { bookingService } from "@/services/booking.service";
import { useAuthStore } from "@/store/use-auth-store";
import type { BookingRecord, BookingStatus } from "@/types/booking";
import type { EventRecord, EventSessionRecord, JsonValue } from "@/types/event";

type PaymentStateFilter = "ALL" | "NONE" | "PENDING" | "CAPTURED" | "FAILED";
type BookingStatusFilter = "ALL" | BookingStatus;

const PAYMENT_PROVIDERS = [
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

function formatDateTime(value?: string | null) {
  if (!value) {
    return "Not scheduled";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString();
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
    case "PARTIALLY_REFUNDED":
      return "bg-rose-50 text-rose-700 border-rose-200";
    default:
      return "bg-slate-50 text-slate-700 border-slate-200";
  }
}

function getEventTitle(eventMap: Record<string, EventRecord>, eventId: string) {
  return eventMap[eventId]?.title || "Event pending sync";
}

function getSessionRecord(
  eventMap: Record<string, EventRecord>,
  booking: BookingRecord,
): EventSessionRecord | null {
  return (
    eventMap[booking.eventId]?.sessions?.find(
      (session) => session.id === booking.sessionId,
    ) ?? null
  );
}

function getSessionLabel(
  eventMap: Record<string, EventRecord>,
  booking: BookingRecord,
) {
  const session = getSessionRecord(eventMap, booking);

  if (!session) {
    return booking.sessionId;
  }

  return session.name || formatDateTime(session.startsAt);
}

function getLatestPaymentIntent(booking: BookingRecord) {
  const intents = booking.paymentIntents ?? [];

  if (!intents.length) {
    return null;
  }

  return [...intents].sort((left, right) => {
    const leftTime = new Date(left.createdAt ?? left.updatedAt ?? 0).getTime();
    const rightTime = new Date(right.createdAt ?? right.updatedAt ?? 0).getTime();

    return rightTime - leftTime;
  })[0];
}

function getPaymentState(booking: BookingRecord): Exclude<
  PaymentStateFilter,
  "ALL"
> {
  const latestIntent = getLatestPaymentIntent(booking);

  if (!latestIntent?.status) {
    return "NONE";
  }

  if (latestIntent.status === "CAPTURED") {
    return "CAPTURED";
  }

  if (latestIntent.status === "FAILED") {
    return "FAILED";
  }

  return "PENDING";
}

function paymentStateTone(state: Exclude<PaymentStateFilter, "ALL">) {
  switch (state) {
    case "CAPTURED":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "PENDING":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "FAILED":
      return "bg-rose-50 text-rose-700 border-rose-200";
    case "NONE":
    default:
      return "bg-slate-50 text-slate-700 border-slate-200";
  }
}

function extractPromotionAttribution(metadata?: JsonValue | null) {
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) {
    return null;
  }

  const record = metadata as Record<string, JsonValue | undefined>;
  const directCode =
    record.promotionCode ??
    record.promoCode ??
    record.discountCode ??
    record.code;

  if (typeof directCode === "string" && directCode.trim()) {
    return directCode.trim().toUpperCase();
  }

  const nestedPromotion = record.promotion;

  if (
    nestedPromotion &&
    typeof nestedPromotion === "object" &&
    !Array.isArray(nestedPromotion)
  ) {
    const nestedCode = (nestedPromotion as Record<string, JsonValue | undefined>)
      .code;

    if (typeof nestedCode === "string" && nestedCode.trim()) {
      return nestedCode.trim().toUpperCase();
    }
  }

  return null;
}

async function hydrateBookings(bookings: BookingRecord[]) {
  const hydrated: BookingRecord[] = [];

  for (let index = 0; index < bookings.length; index += 8) {
    const batch = bookings.slice(index, index + 8);

    const results = await Promise.all(
      batch.map(async (booking) => {
        try {
          return await bookingService.get(booking.id);
        } catch {
          return booking;
        }
      }),
    );

    hydrated.push(...results);
  }

  return hydrated;
}

export function OrganizerOrdersPage() {
  const { isHydrated, isAuthenticated } = useAuthStore();
  const { events, error: eventsError, loadMyEvents } = useEvents();
  const {
    booking,
    error: bookingError,
    isLoading: isBookingLoading,
    loadBooking,
    cancelBooking,
  } = useBookings();
  const {
    paymentIntent,
    error: paymentsError,
    isLoading: isPaymentsLoading,
    createIntent,
  } = usePayments();

  const [allBookings, setAllBookings] = useState<BookingRecord[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [aggregationError, setAggregationError] = useState("");
  const [message, setMessage] = useState("");
  const [selectedEventId, setSelectedEventId] = useState("ALL");
  const [selectedSessionId, setSelectedSessionId] = useState("ALL");
  const [selectedStatus, setSelectedStatus] =
    useState<BookingStatusFilter>("ALL");
  const [selectedPaymentState, setSelectedPaymentState] =
    useState<PaymentStateFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(
    null,
  );
  const [provider, setProvider] =
    useState<(typeof PAYMENT_PROVIDERS)[number]>("STRIPE");
  const [cancelReason, setCancelReason] = useState("");

  const deferredSearchQuery = useDeferredValue(searchQuery);

  const eventMap = useMemo(
    () =>
      Object.fromEntries(events.map((event) => [event.id, event])) as Record<
        string,
        EventRecord
      >,
    [events],
  );

  const refreshOrganizerOrders = useCallback(
    async (preserveSelectedId?: string | null) => {
      if (!isHydrated || !isAuthenticated) {
        setAllBookings([]);
        setSelectedBookingId(null);
        return;
      }

      setIsLoadingOrders(true);
      setAggregationError("");

      try {
        const response = await loadMyEvents({ pageSize: 100 });
        const organizerEvents = response.items;

        if (!organizerEvents.length) {
          setAllBookings([]);
          setSelectedBookingId(null);
          return;
        }

        const bookingResponses = await Promise.allSettled(
          organizerEvents.map((event) => bookingService.list({ eventId: event.id })),
        );

        const merged = bookingResponses.flatMap((result) =>
          result.status === "fulfilled" ? result.value : [],
        );

        if (bookingResponses.some((result) => result.status === "rejected")) {
          setAggregationError(
            "Some event booking streams could not be loaded. Showing the organizer data that is available.",
          );
        }

        const hydrated = await hydrateBookings(
          [...merged].sort((left, right) => {
            const leftTime = new Date(left.createdAt ?? 0).getTime();
            const rightTime = new Date(right.createdAt ?? 0).getTime();

            return rightTime - leftTime;
          }),
        );

        const sorted = hydrated.sort((left, right) => {
          const leftTime = new Date(left.createdAt ?? 0).getTime();
          const rightTime = new Date(right.createdAt ?? 0).getTime();

          return rightTime - leftTime;
        });

        setAllBookings(sorted);

        if (preserveSelectedId && sorted.some((item) => item.id === preserveSelectedId)) {
          setSelectedBookingId(preserveSelectedId);
        } else {
          setSelectedBookingId(sorted[0]?.id ?? null);
        }
      } catch (error) {
        setAggregationError(
          error instanceof Error
            ? error.message
            : "Failed to load organizer orders.",
        );
      } finally {
        setIsLoadingOrders(false);
      }
    },
    [isAuthenticated, isHydrated, loadMyEvents],
  );

  useEffect(() => {
    void refreshOrganizerOrders();
  }, [refreshOrganizerOrders]);

  useEffect(() => {
    if (!selectedBookingId) {
      return;
    }

    void loadBooking(selectedBookingId).catch(() => undefined);
  }, [selectedBookingId, loadBooking]);

  const sessionOptions = useMemo(() => {
    if (selectedEventId !== "ALL") {
      return eventMap[selectedEventId]?.sessions ?? [];
    }

    const sessions = events.flatMap((event) => event.sessions ?? []);
    const seen = new Set<string>();

    return sessions.filter((session) => {
      if (seen.has(session.id)) {
        return false;
      }

      seen.add(session.id);
      return true;
    });
  }, [eventMap, events, selectedEventId]);

  useEffect(() => {
    if (
      selectedSessionId !== "ALL" &&
      !sessionOptions.some((session) => session.id === selectedSessionId)
    ) {
      setSelectedSessionId("ALL");
    }
  }, [selectedSessionId, sessionOptions]);

  const filteredBookings = useMemo(() => {
    const normalizedQuery = deferredSearchQuery.trim().toLowerCase();

    return allBookings.filter((item) => {
      if (selectedEventId !== "ALL" && item.eventId !== selectedEventId) {
        return false;
      }

      if (selectedSessionId !== "ALL" && item.sessionId !== selectedSessionId) {
        return false;
      }

      if (selectedStatus !== "ALL" && item.status !== selectedStatus) {
        return false;
      }

      if (
        selectedPaymentState !== "ALL" &&
        getPaymentState(item) !== selectedPaymentState
      ) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      const haystack = [
        item.bookingNumber,
        item.customerName,
        item.customerEmail,
        getEventTitle(eventMap, item.eventId),
        getSessionLabel(eventMap, item),
        extractPromotionAttribution(item.metadata),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    });
  }, [
    allBookings,
    deferredSearchQuery,
    eventMap,
    selectedEventId,
    selectedPaymentState,
    selectedSessionId,
    selectedStatus,
  ]);

  useEffect(() => {
    if (!filteredBookings.length) {
      setSelectedBookingId(null);
      return;
    }

    if (!selectedBookingId || !filteredBookings.some((item) => item.id === selectedBookingId)) {
      setSelectedBookingId(filteredBookings[0].id);
    }
  }, [filteredBookings, selectedBookingId]);

  const selectedBooking = useMemo(() => {
    if (!selectedBookingId) {
      return null;
    }

    if (booking?.id === selectedBookingId) {
      return booking;
    }

    return allBookings.find((item) => item.id === selectedBookingId) ?? null;
  }, [allBookings, booking, selectedBookingId]);

  const visibleMetrics = useMemo(() => {
    const gross = filteredBookings.reduce(
      (sum, item) => sum + Number(item.totalAmount ?? 0),
      0,
    );
    const confirmedRevenue = filteredBookings
      .filter((item) => item.status === "CONFIRMED")
      .reduce((sum, item) => sum + Number(item.totalAmount ?? 0), 0);
    const pendingRevenue = filteredBookings
      .filter((item) => item.status === "PENDING_PAYMENT")
      .reduce((sum, item) => sum + Number(item.totalAmount ?? 0), 0);
    const refundExposure = filteredBookings.reduce((sum, item) => {
      const refundAmount =
        item.refunds?.reduce(
          (refundSum, refund) => refundSum + Number(refund.amount ?? 0),
          0,
        ) ?? 0;

      return sum + refundAmount;
    }, 0);
    const uniqueBuyers = new Set(
      filteredBookings.map(
        (item) => item.customerEmail || item.userId || item.id,
      ),
    ).size;
    const promoAttributed = filteredBookings.filter((item) =>
      Boolean(extractPromotionAttribution(item.metadata)),
    ).length;

    return {
      bookings: filteredBookings.length,
      gross,
      confirmedRevenue,
      pendingRevenue,
      refundExposure,
      uniqueBuyers,
      promoAttributed,
    };
  }, [filteredBookings]);

  const operationalSignals = useMemo(() => {
    const atRiskOrders = filteredBookings.filter(
      (item) => item.status === "PENDING_PAYMENT",
    ).length;
    const cancelledOrders = filteredBookings.filter(
      (item) => item.status === "CANCELLED",
    ).length;
    const seatsCommitted = filteredBookings.reduce(
      (sum, item) => sum + (item.bookedSeats?.length ?? 0),
      0,
    );

    return {
      atRiskOrders,
      cancelledOrders,
      seatsCommitted,
    };
  }, [filteredBookings]);

  async function handleCreatePaymentIntent() {
    if (!selectedBooking) {
      return;
    }

    setMessage("");

    try {
      await createIntent({
        bookingId: selectedBooking.id,
        provider,
      });
      await refreshOrganizerOrders(selectedBooking.id);
      await loadBooking(selectedBooking.id);
      setMessage("Payment intent created and organizer order detail refreshed.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Failed to create payment intent.",
      );
    }
  }

  async function handleCancelBooking() {
    if (!selectedBooking) {
      return;
    }

    setMessage("");

    try {
      await cancelBooking(selectedBooking.id, {
        reason: cancelReason.trim() || undefined,
      });
      await refreshOrganizerOrders(selectedBooking.id);
      await loadBooking(selectedBooking.id);
      setCancelReason("");
      setMessage("Booking cancelled and inventory was released where applicable.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Failed to cancel booking.",
      );
    }
  }

  if (!isHydrated || !isAuthenticated) {
    return (
      <OrganizerShell
        activeSection="orders"
        title="Orders"
        description="Run buyer operations, payment recovery, and booking control from one organizer command surface."
      >
        <OrganizerPanelCard
          title="Sign in required"
          description="Organizer order operations require an authenticated session."
        >
          <div className="rounded-[26px] border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
            <p className="text-base font-semibold text-slate-950">
              Continue to organizer access
            </p>
            <p className="mx-auto mt-2 max-w-2xl text-sm leading-7 text-slate-500">
              Sign in to load your event catalog, cross-event booking pipeline,
              customer lifecycle, and payment recovery actions.
            </p>
            <Link
              href="/login?next=%2ForganizerAccess%2Forders"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#6D28FF] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#5B21D9]"
            >
              <ArrowUpRight className="h-4 w-4" />
              Continue to login
            </Link>
          </div>
        </OrganizerPanelCard>
      </OrganizerShell>
    );
  }

  return (
    <OrganizerShell
      activeSection="orders"
      title="Orders"
      description="Command bookings across your event portfolio, recover pending revenue, monitor refund exposure, and keep buyer operations moving."
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <OrdersMetricCard
          label="Bookings In View"
          value={String(visibleMetrics.bookings)}
          helper={`${allBookings.length} total across your organizer portfolio`}
        />
        <OrdersMetricCard
          label="Gross Booked"
          value={formatMoney(
            visibleMetrics.gross,
            filteredBookings[0]?.currency || "USD",
          )}
          helper="Visible booking value"
        />
        <OrdersMetricCard
          label="Confirmed Revenue"
          value={formatMoney(
            visibleMetrics.confirmedRevenue,
            filteredBookings[0]?.currency || "USD",
          )}
          helper="Paid and confirmed orders"
        />
        <OrdersMetricCard
          label="Pending At Risk"
          value={formatMoney(
            visibleMetrics.pendingRevenue,
            filteredBookings[0]?.currency || "USD",
          )}
          helper="Awaiting payment capture"
        />
        <OrdersMetricCard
          label="Refund Exposure"
          value={formatMoney(
            visibleMetrics.refundExposure,
            filteredBookings[0]?.currency || "USD",
          )}
          helper="Recorded refund value"
        />
      </div>

      <div className="grid gap-6 2xl:grid-cols-[1.06fr_0.94fr]">
        <OrganizerPanelCard
          title="Operations Focus"
          description="Monitor the pipeline pressure points that affect revenue, service quality, and checkout completion."
        >
          <div className="grid gap-4 lg:grid-cols-3">
            <SignalCard
              title="Revenue recovery"
              value={`${operationalSignals.atRiskOrders} pending`}
              text="Pending-payment bookings are the fastest recovery opportunity for this organizer cycle."
            />
            <SignalCard
              title="Seat commitment"
              value={`${operationalSignals.seatsCommitted} seats`}
              text="Reserved seating commitments help surface fulfillment and cancellation exposure quickly."
            />
            <SignalCard
              title="Promo attribution"
              value={`${visibleMetrics.promoAttributed} bookings`}
              text="Promotion-linked bookings appear when attribution data is present on the booking metadata payload."
            />
          </div>
        </OrganizerPanelCard>

        <OrganizerPanelCard
          title="Operational Notes"
          description="Important context for your current filtered order set."
        >
          <div className="space-y-3">
            <OrganizerSimpleNotice
              title="Buyer coverage"
              text={`${visibleMetrics.uniqueBuyers} unique buyers are represented in the current view.`}
            />
            <OrganizerSimpleNotice
              title="Cancellation pressure"
              text={`${operationalSignals.cancelledOrders} cancelled bookings are in view. Review seat release and customer follow-up where needed.`}
            />
            <OrganizerSimpleNotice
              title="Portfolio scope"
              text={
                events.length
                  ? `${events.length} organizer events are currently contributing to the orders command center.`
                  : "Create organizer events first to activate the cross-event booking surface."
              }
            />
          </div>
        </OrganizerPanelCard>
      </div>

      {(message || aggregationError || eventsError || bookingError || paymentsError) ? (
        <div className="rounded-[24px] border border-slate-200 bg-white px-5 py-4 text-sm text-slate-700 shadow-[0_12px_28px_rgba(15,23,42,0.04)]">
          {message ||
            aggregationError ||
            eventsError ||
            bookingError ||
            paymentsError}
        </div>
      ) : null}

      <OrganizerPanelCard
        title="Portfolio Filters"
        description="Slice the command center by event, session, booking status, payment state, and customer search intent."
      >
        <div className="grid gap-4 xl:grid-cols-[1.4fr_repeat(4,minmax(0,1fr))]">
          <div className="flex items-center gap-3 rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-3">
            <Search className="h-4.5 w-4.5 text-[#6D28FF]" />
            <input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search booking, buyer, event, session, or promo code"
              className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
            />
          </div>

          <select
            value={selectedEventId}
            onChange={(event) => setSelectedEventId(event.target.value)}
            className="rounded-[22px] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#6D28FF]"
          >
            <option value="ALL">All events</option>
            {events.map((event) => (
              <option key={event.id} value={event.id}>
                {event.title}
              </option>
            ))}
          </select>

          <select
            value={selectedSessionId}
            onChange={(event) => setSelectedSessionId(event.target.value)}
            className="rounded-[22px] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#6D28FF]"
          >
            <option value="ALL">All sessions</option>
            {sessionOptions.map((session) => (
              <option key={session.id} value={session.id}>
                {session.name || formatDateTime(session.startsAt)}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(event) =>
              setSelectedStatus(event.target.value as BookingStatusFilter)
            }
            className="rounded-[22px] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#6D28FF]"
          >
            <option value="ALL">All booking states</option>
            <option value="PENDING_PAYMENT">Pending payment</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="REFUNDED">Refunded</option>
            <option value="PARTIALLY_REFUNDED">Partially refunded</option>
          </select>

          <select
            value={selectedPaymentState}
            onChange={(event) =>
              setSelectedPaymentState(event.target.value as PaymentStateFilter)
            }
            className="rounded-[22px] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#6D28FF]"
          >
            <option value="ALL">All payment states</option>
            <option value="PENDING">Pending</option>
            <option value="CAPTURED">Captured</option>
            <option value="FAILED">Failed</option>
            <option value="NONE">No intent</option>
          </select>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void refreshOrganizerOrders(selectedBookingId)}
            disabled={isLoadingOrders}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-[#6D28FF]/25 hover:text-[#6D28FF] disabled:opacity-50"
          >
            {isLoadingOrders ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RotateCcw className="h-4 w-4" />
            )}
            Refresh portfolio
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedEventId("ALL");
              setSelectedSessionId("ALL");
              setSelectedStatus("ALL");
              setSelectedPaymentState("ALL");
              setSearchQuery("");
            }}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-[#6D28FF]/25 hover:text-[#6D28FF]"
          >
            <Sparkles className="h-4 w-4" />
            Reset filters
          </button>
        </div>
      </OrganizerPanelCard>

      {!isLoadingOrders && !events.length ? (
        <OrganizerPanelCard
          title="No organizer events yet"
          description="Orders activate after your organizer catalog exists."
        >
          <div className="rounded-[26px] border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
            <p className="text-base font-semibold text-slate-950">
              Create your event portfolio first
            </p>
            <p className="mx-auto mt-2 max-w-2xl text-sm leading-7 text-slate-500">
              Once events and sessions exist, this command center will aggregate
              bookings, payment recovery, seats, and customer lifecycle actions
              across your organizer operation.
            </p>
            <Link
              href="/organizerAccess/events"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#6D28FF] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#5B21D9]"
            >
              <ArrowUpRight className="h-4 w-4" />
              Go to events workspace
            </Link>
          </div>
        </OrganizerPanelCard>
      ) : null}

      {events.length ? (
        <div className="grid gap-6 2xl:grid-cols-[0.9fr_1.1fr]">
          <OrganizerPanelCard
            title="Order Stream"
            description="Monitor the live organizer order pipeline and pivot into any buyer record."
          >
            {isLoadingOrders && !allBookings.length ? (
              <EmptyState
                title="Loading organizer orders"
                text="Your event portfolio and booking streams are being aggregated now."
              />
            ) : filteredBookings.length ? (
              <div className="space-y-3">
                {filteredBookings.map((item) => {
                  const promotionCode = extractPromotionAttribution(item.metadata);
                  const paymentState = getPaymentState(item);

                  return (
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
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-950">
                            {item.customerName ||
                              item.customerEmail ||
                              item.bookingNumber}
                          </p>
                          <p className="mt-1 truncate text-sm text-slate-500">
                            {getEventTitle(eventMap, item.eventId)}
                          </p>
                          <p className="mt-1 truncate text-sm text-slate-500">
                            {item.bookingNumber} - {getSessionLabel(eventMap, item)}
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
                          <span
                            className={cx(
                              "rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em]",
                              paymentStateTone(paymentState),
                            )}
                          >
                            {paymentState}
                          </span>
                          {promotionCode ? (
                            <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6D28FF]">
                              {promotionCode}
                            </span>
                          ) : null}
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
                        <span>
                          {formatMoney(item.totalAmount, item.currency)}
                        </span>
                        <span>
                          {(item.bookedSeats?.length ?? 0)} seats
                        </span>
                        <span>{formatDateTime(item.createdAt)}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                title="No orders in this slice"
                text="Adjust filters or create new demand through events, ticketing, and promotions to populate this stream."
              />
            )}
          </OrganizerPanelCard>

          <OrganizerPanelCard
            title="Order Detail"
            description="Inspect event context, buyer identity, payment activity, refund history, and lifecycle controls."
          >
            {selectedBooking ? (
              <div className="space-y-5">
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                  <SnapshotCard
                    icon={<ReceiptText className="h-4 w-4" />}
                    label="Order"
                    value={selectedBooking.bookingNumber}
                  />
                  <SnapshotCard
                    icon={<CalendarClock className="h-4 w-4" />}
                    label="Session"
                    value={getSessionLabel(eventMap, selectedBooking)}
                  />
                  <SnapshotCard
                    icon={<Wallet className="h-4 w-4" />}
                    label="Total"
                    value={formatMoney(
                      selectedBooking.totalAmount,
                      selectedBooking.currency,
                    )}
                  />
                  <SnapshotCard
                    icon={<CheckCircle2 className="h-4 w-4" />}
                    label="Status"
                    value={selectedBooking.status.replaceAll("_", " ")}
                  />
                </div>

                <div className="grid gap-5 xl:grid-cols-[0.92fr_1.08fr]">
                  <div className="space-y-5">
                    <DetailCard
                      title="Event Context"
                      description="Commercial and scheduling context for the selected booking."
                    >
                      <DetailRow
                        label="Event"
                        value={getEventTitle(eventMap, selectedBooking.eventId)}
                      />
                      <DetailRow
                        label="Session"
                        value={getSessionLabel(eventMap, selectedBooking)}
                      />
                      <DetailRow
                        label="Session start"
                        value={formatDateTime(
                          getSessionRecord(eventMap, selectedBooking)?.startsAt,
                        )}
                      />
                      <DetailRow
                        label="Created"
                        value={formatDateTime(selectedBooking.createdAt)}
                      />
                    </DetailCard>

                    <DetailCard
                      title="Buyer Identity"
                      description="Customer details attached to the booking."
                    >
                      <div className="space-y-3">
                        <IdentityRow
                          icon={<UserRound className="h-4 w-4" />}
                          label="Name"
                          value={selectedBooking.customerName || "Not supplied"}
                        />
                        <IdentityRow
                          icon={<UserRound className="h-4 w-4" />}
                          label="Email"
                          value={selectedBooking.customerEmail || "Not supplied"}
                        />
                        <IdentityRow
                          icon={<UserRound className="h-4 w-4" />}
                          label="Phone"
                          value={selectedBooking.customerPhone || "Not supplied"}
                        />
                      </div>
                    </DetailCard>

                    <DetailCard
                      title="Promotion Attribution"
                      description="Promo usage appears when booking metadata includes attribution signals."
                    >
                      {extractPromotionAttribution(selectedBooking.metadata) ? (
                        <div className="rounded-[20px] border border-[#6D28FF]/20 bg-[#faf7ff] px-4 py-4">
                          <p className="text-sm font-semibold text-slate-950">
                            Promo code{" "}
                            {extractPromotionAttribution(selectedBooking.metadata)}
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            Attribution was found on this booking payload and is now visible to the organizer operations team.
                          </p>
                        </div>
                      ) : (
                        <EmptyState
                          title="No promotion attribution"
                          text="This booking does not currently expose promo metadata from checkout."
                          compact
                        />
                      )}
                    </DetailCard>

                    <DetailCard
                      title="Lifecycle Controls"
                      description="Recover revenue or close the booking responsibly."
                    >
                      <div className="space-y-3">
                        <select
                          value={provider}
                          onChange={(event) =>
                            setProvider(
                              event.target.value as (typeof PAYMENT_PROVIDERS)[number],
                            )
                          }
                          className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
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
                          disabled={
                            isPaymentsLoading ||
                            selectedBooking.status !== "PENDING_PAYMENT"
                          }
                          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#6D28FF] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#5B21D9] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isPaymentsLoading ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <CreditCard className="h-4 w-4" />
                          )}
                          Create payment intent
                        </button>

                        <textarea
                          value={cancelReason}
                          onChange={(event) => setCancelReason(event.target.value)}
                          rows={3}
                          placeholder="Optional cancellation reason"
                          className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
                        />

                        <button
                          type="button"
                          onClick={() => void handleCancelBooking()}
                          disabled={
                            isBookingLoading ||
                            selectedBooking.status === "CANCELLED" ||
                            selectedBooking.status === "REFUNDED" ||
                            selectedBooking.status === "PARTIALLY_REFUNDED"
                          }
                          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-white px-4 py-3 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <XCircle className="h-4 w-4" />
                          Cancel booking
                        </button>
                      </div>
                    </DetailCard>
                  </div>

                  <div className="space-y-5">
                    <DetailCard
                      title="Ticket Breakdown"
                      description="Commercial inventory sold on this order."
                    >
                      <div className="space-y-3">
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
                                Qty {item.quantity} -{" "}
                                {formatMoney(
                                  item.lineTotal,
                                  selectedBooking.currency,
                                )}
                              </p>
                            </div>
                          ))
                        ) : (
                          <EmptyState
                            title="No line items"
                            text="Detailed line items were not returned for this booking."
                            compact
                          />
                        )}
                      </div>
                    </DetailCard>

                    <DetailCard
                      title="Seat Allocation"
                      description="Reserved seating commitment and assignment detail."
                    >
                      <div className="space-y-3">
                        {selectedBooking.bookedSeats?.length ? (
                          selectedBooking.bookedSeats.map((seat) => (
                            <div
                              key={seat.id}
                              className="rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-4"
                            >
                              <p className="text-sm font-semibold text-slate-950">
                                {seat.sectionName || "Section"}
                                {seat.rowLabel ? ` - Row ${seat.rowLabel}` : ""}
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
                          <EmptyState
                            title="No reserved seats"
                            text="This booking does not currently carry reserved-seat assignments."
                            compact
                          />
                        )}
                      </div>
                    </DetailCard>

                    <DetailCard
                      title="Payment Activity"
                      description="Latest intent creation, status tracking, and checkout handoff."
                    >
                      {paymentIntent?.bookingId === selectedBooking.id ? (
                        <div className="rounded-[20px] border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm text-emerald-700">
                          Latest intent created through organizer operations:{" "}
                          {paymentIntent.provider} - {paymentIntent.status}
                        </div>
                      ) : null}

                      <div className="mt-4 space-y-3">
                        {selectedBooking.paymentIntents?.length ? (
                          selectedBooking.paymentIntents.map((intent) => (
                            <div
                              key={intent.id}
                              className="rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-4"
                            >
                              <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                  <p className="text-sm font-semibold text-slate-950">
                                    {intent.provider || "Provider"}
                                  </p>
                                  <p className="mt-1 text-sm text-slate-500">
                                    {formatMoney(
                                      intent.amount,
                                      intent.currency || selectedBooking.currency,
                                    )}
                                  </p>
                                  <p className="mt-1 text-sm text-slate-500">
                                    {formatDateTime(intent.createdAt)}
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
                                  className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#6D28FF] transition hover:text-[#5B21D9]"
                                >
                                  Open checkout link
                                  <ArrowUpRight className="h-4 w-4" />
                                </a>
                              ) : null}
                            </div>
                          ))
                        ) : (
                          <EmptyState
                            title="No payment intents"
                            text="This booking has not produced payment intent activity yet."
                            compact
                          />
                        )}
                      </div>
                    </DetailCard>

                    <DetailCard
                      title="Refund Ledger"
                      description="Track refund activity and buyer compensation on the selected order."
                    >
                      <div className="space-y-3">
                        {selectedBooking.refunds?.length ? (
                          selectedBooking.refunds.map((refund) => (
                            <div
                              key={refund.id}
                              className="rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-4"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <p className="text-sm font-semibold text-slate-950">
                                  {formatMoney(
                                    refund.amount,
                                    refund.currency || selectedBooking.currency,
                                  )}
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
                          <EmptyState
                            title="No refunds recorded"
                            text="Refund activity will surface here when the booking enters a reversal flow."
                            compact
                          />
                        )}
                      </div>
                    </DetailCard>
                  </div>
                </div>
              </div>
            ) : (
              <EmptyState
                title="Select an order"
                text="Choose a booking from the left to inspect event context, buyer identity, payment activity, and lifecycle controls."
              />
            )}
          </OrganizerPanelCard>
        </div>
      ) : null}
    </OrganizerShell>
  );
}

function OrdersMetricCard({
  label,
  value,
  helper,
}: {
  label: string;
  value: string;
  helper: string;
}) {
  return (
    <div className="rounded-[24px] border border-slate-200 bg-white px-5 py-5 shadow-[0_14px_36px_rgba(15,23,42,0.05)]">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
        {label}
      </p>
      <p className="mt-3 text-[30px] font-semibold tracking-[-0.04em] text-slate-950">
        {value}
      </p>
      <p className="mt-2 text-sm leading-6 text-slate-500">{helper}</p>
    </div>
  );
}

function SignalCard({
  title,
  value,
  text,
}: {
  title: string;
  value: string;
  text: string;
}) {
  return (
    <div className="rounded-[24px] border border-slate-200 bg-slate-50 px-5 py-5">
      <p className="text-sm font-semibold text-slate-950">{title}</p>
      <p className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-[#6D28FF]">
        {value}
      </p>
      <p className="mt-2 text-sm leading-6 text-slate-500">{text}</p>
    </div>
  );
}

function SnapshotCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4">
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
      <span className="text-right text-sm font-semibold text-slate-950">
        {value}
      </span>
    </div>
  );
}

function IdentityRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-[18px] bg-slate-50 px-4 py-3">
      <div className="flex min-w-0 items-center gap-2 text-slate-500">
        {icon}
        <span className="text-sm">{label}</span>
      </div>
      <span className="text-right text-sm font-semibold text-slate-950">
        {value}
      </span>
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
        "rounded-[24px] border border-dashed border-slate-300 bg-slate-50 text-center",
        compact ? "px-4 py-6" : "px-5 py-10",
      )}
    >
      <div className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#6D28FF]">
        {compact ? (
          <AlertTriangle className="h-5 w-5" />
        ) : (
          <Ticket className="h-5 w-5" />
        )}
      </div>
      <p className="mt-4 text-sm font-semibold text-slate-950">{title}</p>
      <p className="mt-2 text-sm leading-6 text-slate-500">{text}</p>
    </div>
  );
}
