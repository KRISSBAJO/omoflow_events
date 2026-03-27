import { apiRequest } from "@/lib/api-client";
import type {
  CreateVenueLayoutPayload,
  CreateVenuePayload,
  DuplicateVenueLayoutPayload,
  LayoutSeatUpsertResult,
  LayoutSectionUpsertResult,
  LayoutStatus,
  PublishVenueLayoutPayload,
  UpdateVenueLayoutPayload,
  UpdateVenuePayload,
  UpsertVenueSeatPayload,
  UpsertVenueSectionPayload,
  VenueLayoutRecord,
  VenueListResponse,
  VenueQueryParams,
  VenueRecord,
} from "@/types/venue";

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

export const venueService = {
  async create(payload: CreateVenuePayload) {
    return apiRequest<VenueRecord>("/venues", {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async findAll(params: VenueQueryParams = {}) {
    return apiRequest<VenueListResponse>(`/venues${buildQueryString(params)}`, {
      method: "GET",
      auth: false,
    });
  },

  async findOne(venueId: string) {
    return apiRequest<VenueRecord>(`/venues/${venueId}`, {
      method: "GET",
      auth: false,
    });
  },

  async update(venueId: string, payload: UpdateVenuePayload) {
    return apiRequest<VenueRecord>(`/venues/${venueId}`, {
      method: "PATCH",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async archive(venueId: string) {
    return apiRequest<VenueRecord>(`/venues/${venueId}/archive`, {
      method: "POST",
      auth: true,
    });
  },

  async createLayout(venueId: string, payload: CreateVenueLayoutPayload) {
    return apiRequest<VenueLayoutRecord>(`/venues/${venueId}/layouts`, {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async findLayouts(venueId: string, status?: LayoutStatus) {
    return apiRequest<VenueLayoutRecord[]>(
      `/venues/${venueId}/layouts${buildQueryString({ status })}`,
      {
        method: "GET",
        auth: false,
      },
    );
  },

  async findLayout(layoutId: string) {
    return apiRequest<VenueLayoutRecord>(`/venues/layouts/${layoutId}`, {
      method: "GET",
      auth: false,
    });
  },

  async updateLayout(layoutId: string, payload: UpdateVenueLayoutPayload) {
    return apiRequest<VenueLayoutRecord>(`/venues/layouts/${layoutId}`, {
      method: "PATCH",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async duplicateLayout(
    layoutId: string,
    payload: DuplicateVenueLayoutPayload,
  ) {
    return apiRequest<VenueLayoutRecord>(`/venues/layouts/${layoutId}/duplicate`, {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async publishLayout(layoutId: string, payload: PublishVenueLayoutPayload = {}) {
    return apiRequest<VenueLayoutRecord>(`/venues/layouts/${layoutId}/publish`, {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async upsertSections(layoutId: string, sections: UpsertVenueSectionPayload[]) {
    return apiRequest<LayoutSectionUpsertResult[]>(
      `/venues/layouts/${layoutId}/sections/bulk-upsert`,
      {
        method: "POST",
        auth: true,
        body: JSON.stringify({ sections }),
      },
    );
  },

  async upsertSeats(layoutId: string, seats: UpsertVenueSeatPayload[]) {
    return apiRequest<LayoutSeatUpsertResult>(
      `/venues/layouts/${layoutId}/seats/bulk-upsert`,
      {
        method: "POST",
        auth: true,
        body: JSON.stringify({ seats }),
      },
    );
  },
};
