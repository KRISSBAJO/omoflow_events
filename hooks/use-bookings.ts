"use client";

import { useCallback, useState } from "react";
import { bookingService } from "@/services/booking.service";
import type {
  BookingListQueryParams,
  BookingRecord,
  CancelBookingPayload,
  CreateBookingPayload,
} from "@/types/booking";

export function useBookings() {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [booking, setBooking] = useState<BookingRecord | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const clearError = useCallback(() => {
    setError("");
  }, []);

  const loadBookings = useCallback(async (params: BookingListQueryParams = {}) => {
    try {
      setError("");
      setIsLoading(true);
      const data = await bookingService.list(params);
      setBookings(data);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load bookings";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadBooking = useCallback(async (bookingId: string) => {
    try {
      setError("");
      setIsLoading(true);
      const data = await bookingService.get(bookingId);
      setBooking(data);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load booking";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createBooking = useCallback(async (payload: CreateBookingPayload) => {
    try {
      setError("");
      setIsLoading(true);
      const created = await bookingService.create(payload);
      setBooking(created);
      setBookings((prev) => [created, ...prev]);
      return created;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to create booking";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const cancelBooking = useCallback(
    async (bookingId: string, payload: CancelBookingPayload = {}) => {
      try {
        setError("");
        setIsLoading(true);
        const updated = await bookingService.cancel(bookingId, payload);
        setBooking((prev) => (prev?.id === bookingId ? updated : prev));
        setBookings((prev) =>
          prev.map((item) => (item.id === bookingId ? updated : item)),
        );
        return updated;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to cancel booking";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  return {
    bookings,
    booking,
    isLoading,
    error,
    clearError,
    loadBookings,
    loadBooking,
    createBooking,
    cancelBooking,
  };
}
