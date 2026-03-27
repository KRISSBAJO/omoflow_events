"use client";

import { useCallback, useState } from "react";
import { eventService } from "@/services/event.service";
import type {
  CancelEventPayload,
  CreateEventPayload,
  CreateEventSessionPayload,
  EventQueryParams,
  EventRecord,
  EventsListResponse,
  PublishEventPayload,
  UpdateEventPayload,
  UpdateEventSessionPayload,
} from "@/types/event";

type EventsMeta = {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

const DEFAULT_META: EventsMeta = {
  total: 0,
  page: 1,
  pageSize: 20,
  totalPages: 0,
};

export function useEvents() {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [event, setEvent] = useState<EventRecord | null>(null);
  const [meta, setMeta] = useState<EventsMeta>(DEFAULT_META);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const clearError = useCallback(() => {
    setError("");
  }, []);

  const applyListResponse = useCallback((data: EventsListResponse) => {
    setEvents(data.items);
    setMeta({
      total: data.total,
      page: data.page,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
    });
  }, []);

  const loadEvents = useCallback(async (params?: EventQueryParams) => {
    try {
      setError("");
      setIsLoading(true);
      const data = await eventService.findAll(params);
      applyListResponse(data);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load events";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [applyListResponse]);

  const loadMyEvents = useCallback(async (params?: EventQueryParams) => {
    try {
      setError("");
      setIsLoading(true);
      const data = await eventService.findMine(params);
      applyListResponse(data);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load your events";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [applyListResponse]);

  const loadEvent = useCallback(async (eventId: string) => {
    try {
      setError("");
      setIsLoading(true);
      const data = await eventService.findOne(eventId);
      setEvent(data);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load event";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createEvent = useCallback(async (payload: CreateEventPayload) => {
    try {
      setError("");
      setIsLoading(true);
      const created = await eventService.create(payload);
      setEvent(created);
      setEvents((prev) => [created, ...prev]);
      setMeta((prev) => ({ ...prev, total: prev.total + 1 }));
      return created;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to create event";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateEvent = useCallback(
    async (eventId: string, payload: UpdateEventPayload) => {
      try {
        setError("");
        setIsLoading(true);
        const updated = await eventService.update(eventId, payload);

        setEvent((prev) => (prev?.id === eventId ? updated : prev));
        setEvents((prev) =>
          prev.map((item) => (item.id === eventId ? updated : item)),
        );

        return updated;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to update event";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const addSession = useCallback(
    async (eventId: string, payload: CreateEventSessionPayload) => {
      try {
        setError("");
        setIsLoading(true);
        const session = await eventService.addSession(eventId, payload);

        setEvent((prev) =>
          prev?.id === eventId
            ? {
                ...prev,
                sessions: [...prev.sessions, session].sort(
                  (a, b) =>
                    new Date(a.startsAt).getTime() -
                    new Date(b.startsAt).getTime(),
                ),
              }
            : prev,
        );

        return session;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to add session";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const updateSession = useCallback(
    async (
      eventId: string,
      sessionId: string,
      payload: UpdateEventSessionPayload,
    ) => {
      try {
        setError("");
        setIsLoading(true);
        const updated = await eventService.updateSession(
          eventId,
          sessionId,
          payload,
        );

        setEvent((prev) =>
          prev?.id === eventId
            ? {
                ...prev,
                sessions: prev.sessions
                  .map((item) => (item.id === sessionId ? updated : item))
                  .sort(
                    (a, b) =>
                      new Date(a.startsAt).getTime() -
                      new Date(b.startsAt).getTime(),
                  ),
              }
            : prev,
        );

        return updated;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to update session";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const removeSession = useCallback(async (eventId: string, sessionId: string) => {
    try {
      setError("");
      setIsLoading(true);
      const result = await eventService.removeSession(eventId, sessionId);

      setEvent((prev) =>
        prev?.id === eventId
          ? {
              ...prev,
              sessions: prev.sessions.filter((item) => item.id !== sessionId),
            }
          : prev,
      );

      return result;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to remove session";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const submitForReview = useCallback(async (eventId: string) => {
    try {
      setError("");
      setIsLoading(true);
      const updated = await eventService.submitForReview(eventId);

      setEvent((prev) => (prev?.id === eventId ? updated : prev));
      setEvents((prev) =>
        prev.map((item) => (item.id === eventId ? updated : item)),
      );

      return updated;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to submit event for review";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const publishEvent = useCallback(
    async (eventId: string, payload: PublishEventPayload = {}) => {
      try {
        setError("");
        setIsLoading(true);
        const updated = await eventService.publish(eventId, payload);

        setEvent((prev) => (prev?.id === eventId ? updated : prev));
        setEvents((prev) =>
          prev.map((item) => (item.id === eventId ? updated : item)),
        );

        return updated;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to publish event";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const openSales = useCallback(async (eventId: string) => {
    try {
      setError("");
      setIsLoading(true);
      const updated = await eventService.openSales(eventId);

      setEvent((prev) => (prev?.id === eventId ? updated : prev));
      setEvents((prev) =>
        prev.map((item) => (item.id === eventId ? updated : item)),
      );

      return updated;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to open sales";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const pauseSales = useCallback(async (eventId: string) => {
    try {
      setError("");
      setIsLoading(true);
      const updated = await eventService.pauseSales(eventId);

      setEvent((prev) => (prev?.id === eventId ? updated : prev));
      setEvents((prev) =>
        prev.map((item) => (item.id === eventId ? updated : item)),
      );

      return updated;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to pause sales";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const closeSales = useCallback(async (eventId: string) => {
    try {
      setError("");
      setIsLoading(true);
      const updated = await eventService.closeSales(eventId);

      setEvent((prev) => (prev?.id === eventId ? updated : prev));
      setEvents((prev) =>
        prev.map((item) => (item.id === eventId ? updated : item)),
      );

      return updated;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to close sales";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const cancelEvent = useCallback(
    async (eventId: string, payload: CancelEventPayload = {}) => {
      try {
        setError("");
        setIsLoading(true);
        const updated = await eventService.cancel(eventId, payload);

        setEvent((prev) => (prev?.id === eventId ? updated : prev));
        setEvents((prev) =>
          prev.map((item) => (item.id === eventId ? updated : item)),
        );

        return updated;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to cancel event";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const archiveEvent = useCallback(async (eventId: string) => {
    try {
      setError("");
      setIsLoading(true);
      const updated = await eventService.archive(eventId);

      setEvent((prev) => (prev?.id === eventId ? updated : prev));
      setEvents((prev) =>
        prev.map((item) => (item.id === eventId ? updated : item)),
      );

      return updated;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to archive event";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    events,
    event,
    meta,
    isLoading,
    error,
    clearError,
    loadEvents,
    loadMyEvents,
    loadEvent,
    createEvent,
    updateEvent,
    addSession,
    updateSession,
    removeSession,
    submitForReview,
    publishEvent,
    openSales,
    pauseSales,
    closeSales,
    cancelEvent,
    archiveEvent,
  };
}