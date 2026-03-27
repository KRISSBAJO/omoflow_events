import { apiRequest } from "@/lib/api-client";
import type {
  BookingListQueryParams,
  BookingRecord,
  CancelBookingPayload,
  CreateBookingPayload,
} from "@/types/booking";

function buildQueryString(
  params: Record<string, string | number | boolean | undefined>,
) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }

    searchParams.set(key, String(value));
  });

  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

export const bookingService = {
  async create(payload: CreateBookingPayload) {
    return apiRequest<BookingRecord>("/bookings", {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async list(params: BookingListQueryParams = {}) {
    return apiRequest<BookingRecord[]>(`/bookings${buildQueryString(params)}`, {
      method: "GET",
      auth: true,
    });
  },

  async get(bookingId: string) {
    return apiRequest<BookingRecord>(`/bookings/${bookingId}`, {
      method: "GET",
      auth: true,
    });
  },

  async cancel(bookingId: string, payload: CancelBookingPayload = {}) {
    return apiRequest<BookingRecord>(`/bookings/${bookingId}/cancel`, {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    });
  },
};
