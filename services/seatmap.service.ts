import { apiRequest } from "@/lib/api-client";
import type {
  CreateSeatHoldPayload,
  CreateSeatHoldResult,
  GenerateSeatInventoryPayload,
  GenerateSeatInventoryResult,
  ReleaseExpiredHoldsResult,
  SeatInventoryQueryParams,
  SessionSeatInventoryRecord,
} from "@/types/seatmap";

function buildQueryString(params: Record<string, string | undefined>) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (!value) {
      return;
    }

    searchParams.set(key, value);
  });

  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

export const seatmapService = {
  async generateInventory(
    eventId: string,
    payload: GenerateSeatInventoryPayload = {},
  ) {
    return apiRequest<GenerateSeatInventoryResult>(
      `/seatmaps/events/${eventId}/generate`,
      {
        method: "POST",
        auth: true,
        body: JSON.stringify(payload),
      },
    );
  },

  async listInventory(sessionId: string, params: SeatInventoryQueryParams = {}) {
    return apiRequest<SessionSeatInventoryRecord[]>(
      `/seatmaps/sessions/${sessionId}/inventory${buildQueryString({
        status: params.status,
      })}`,
      {
        method: "GET",
        auth: true,
      },
    );
  },

  async holdSeats(payload: CreateSeatHoldPayload) {
    return apiRequest<CreateSeatHoldResult>("/seatmaps/holds", {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async releaseExpiredHolds() {
    return apiRequest<ReleaseExpiredHoldsResult>("/seatmaps/holds/release-expired", {
      method: "POST",
      auth: true,
    });
  },
};
