import type { JsonValue } from "@/types/event";

export type BookingStatus =
  | "PENDING_PAYMENT"
  | "CONFIRMED"
  | "CANCELLED"
  | "REFUNDED"
  | "PARTIALLY_REFUNDED"
  | (string & {});

export interface BookingItemRecord {
  id: string;
  bookingId: string;
  ticketTypeId: string;
  quantity: number;
  unitPrice: string | number;
  lineSubtotal: string | number;
  lineTotal: string | number;
  createdAt?: string;
  updatedAt?: string;
}

export interface BookedSeatRecord {
  id: string;
  bookingId: string;
  bookingItemId: string;
  ticketTypeId: string;
  sessionId: string;
  sessionSeatInventoryId: string;
  seatLabel?: string | null;
  sectionName?: string | null;
  rowLabel?: string | null;
  seatPrice: string | number;
  currency: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface BookingPaymentIntentRecord {
  id: string;
  status?: string;
  provider?: string;
  amount?: string | number;
  currency?: string;
  checkoutUrl?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface BookingRefundRecord {
  id: string;
  status?: string;
  amount?: string | number;
  currency?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface BookingRecord {
  id: string;
  bookingNumber: string;
  userId?: string | null;
  eventId: string;
  sessionId: string;
  status: BookingStatus;
  currency: string;
  customerEmail?: string | null;
  customerName?: string | null;
  customerPhone?: string | null;
  subtotalAmount: string | number;
  totalAmount: string | number;
  expiresAt?: string | null;
  confirmedAt?: string | null;
  cancelledAt?: string | null;
  metadata?: JsonValue | null;
  createdAt?: string;
  updatedAt?: string;
  items?: BookingItemRecord[];
  bookedSeats?: BookedSeatRecord[];
  paymentIntents?: BookingPaymentIntentRecord[];
  refunds?: BookingRefundRecord[];
}

export interface CreateBookingItemPayload {
  ticketTypeId: string;
  quantity: string;
  seatInventoryIds?: string[];
}

export interface CreateBookingPayload {
  eventId: string;
  sessionId: string;
  customerEmail?: string;
  customerName?: string;
  customerPhone?: string;
  items: CreateBookingItemPayload[];
}

export interface CancelBookingPayload {
  reason?: string;
}

export interface BookingListQueryParams {
  eventId?: string;
  userId?: string;
  status?: BookingStatus;
}
