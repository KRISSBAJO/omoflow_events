import { apiRequest } from "@/lib/api-client";
import type {
  CancelEventPayload,
  CreateEventPayload,
  CreateEventSessionPayload,
  EventActionResult,
  EventQuery,
  EventRecord,
  EventSessionRecord,
  PaginatedEventsResponse,
  PublishEventPayload,
  UpdateEventPayload,
  UpdateEventSessionPayload,
} from "@/types/event";

function buildEventQueryString(query: EventQuery = {}) {
  const searchParams = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }

    searchParams.set(key, String(value));
  });

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : "";
}

export const eventService = {
  async create(payload: CreateEventPayload) {
    return apiRequest<EventRecord>("/events", {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async findAll(query: EventQuery = {}) {
    return apiRequest<PaginatedEventsResponse>(
      `/events${buildEventQueryString(query)}`,
      {
        method: "GET",
        auth: false,
      },
    );
  },

  async findMine(query: EventQuery = {}) {
    return apiRequest<PaginatedEventsResponse>(
      `/events/mine${buildEventQueryString(query)}`,
      {
        method: "GET",
        auth: true,
      },
    );
  },

  async findOne(eventId: string) {
    return apiRequest<EventRecord>(`/events/${eventId}`, {
      method: "GET",
      auth: true,
    });
  },

  async update(eventId: string, payload: UpdateEventPayload) {
    return apiRequest<EventRecord>(`/events/${eventId}`, {
      method: "PATCH",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async addSession(eventId: string, payload: CreateEventSessionPayload) {
    return apiRequest<EventSessionRecord>(`/events/${eventId}/sessions`, {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async updateSession(
    eventId: string,
    sessionId: string,
    payload: UpdateEventSessionPayload,
  ) {
    return apiRequest<EventSessionRecord>(
      `/events/${eventId}/sessions/${sessionId}`,
      {
        method: "PATCH",
        auth: true,
        body: JSON.stringify(payload),
      },
    );
  },

  async removeSession(eventId: string, sessionId: string) {
    return apiRequest<EventActionResult>(
      `/events/${eventId}/sessions/${sessionId}`,
      {
        method: "DELETE",
        auth: true,
      },
    );
  },

  async submitForReview(eventId: string) {
    return apiRequest<EventRecord>(`/events/${eventId}/submit-review`, {
      method: "POST",
      auth: true,
    });
  },

  async publish(eventId: string, payload: PublishEventPayload = {}) {
    return apiRequest<EventRecord>(`/events/${eventId}/publish`, {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async openSales(eventId: string) {
    return apiRequest<EventRecord>(`/events/${eventId}/open-sales`, {
      method: "POST",
      auth: true,
    });
  },

  async pauseSales(eventId: string) {
    return apiRequest<EventRecord>(`/events/${eventId}/pause-sales`, {
      method: "POST",
      auth: true,
    });
  },

  async closeSales(eventId: string) {
    return apiRequest<EventRecord>(`/events/${eventId}/close-sales`, {
      method: "POST",
      auth: true,
    });
  },

  async cancel(eventId: string, payload: CancelEventPayload) {
    return apiRequest<EventRecord>(`/events/${eventId}/cancel`, {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async archive(eventId: string) {
    return apiRequest<EventRecord>(`/events/${eventId}/archive`, {
      method: "POST",
      auth: true,
    });
  },
};
