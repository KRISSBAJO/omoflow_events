"use client";

import { useCallback, useState } from "react";
import { venueService } from "@/services/venue.service";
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

type VenuesMeta = {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

const DEFAULT_META: VenuesMeta = {
  total: 0,
  page: 1,
  pageSize: 20,
  totalPages: 0,
};

export function useVenues() {
  const [venues, setVenues] = useState<VenueRecord[]>([]);
  const [venue, setVenue] = useState<VenueRecord | null>(null);
  const [layouts, setLayouts] = useState<VenueLayoutRecord[]>([]);
  const [layout, setLayout] = useState<VenueLayoutRecord | null>(null);
  const [meta, setMeta] = useState<VenuesMeta>(DEFAULT_META);
  const [lastSectionUpsert, setLastSectionUpsert] = useState<
    LayoutSectionUpsertResult[] | null
  >(null);
  const [lastSeatUpsert, setLastSeatUpsert] =
    useState<LayoutSeatUpsertResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const clearError = useCallback(() => {
    setError("");
  }, []);

  const applyListResponse = useCallback((data: VenueListResponse) => {
    setVenues(data.items);
    setMeta({
      total: data.total,
      page: data.page,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
    });
  }, []);

  const syncVenue = useCallback((updated: VenueRecord) => {
    setVenue(updated);
    setVenues((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item)),
    );
  }, []);

  const syncLayout = useCallback((updated: VenueLayoutRecord) => {
    setLayout(updated);
    setLayouts((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item)),
    );
    setVenue((prev) =>
      prev?.id === updated.venueId
        ? {
            ...prev,
            layouts: (prev.layouts ?? []).map((item) =>
              item.id === updated.id ? updated : item,
            ),
          }
        : prev,
    );
  }, []);

  const loadVenues = useCallback(async (params?: VenueQueryParams) => {
    try {
      setError("");
      setIsLoading(true);
      const data = await venueService.findAll(params);
      applyListResponse(data);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load venues";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [applyListResponse]);

  const loadVenue = useCallback(async (venueId: string) => {
    try {
      setError("");
      setIsLoading(true);
      const data = await venueService.findOne(venueId);
      setVenue(data);
      setLayouts(data.layouts ?? []);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load venue";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createVenue = useCallback(async (payload: CreateVenuePayload) => {
    try {
      setError("");
      setIsLoading(true);
      const created = await venueService.create(payload);
      setVenue(created);
      setVenues((prev) => [created, ...prev]);
      setMeta((prev) => ({ ...prev, total: prev.total + 1 }));
      return created;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to create venue";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateVenue = useCallback(
    async (venueId: string, payload: UpdateVenuePayload) => {
      try {
        setError("");
        setIsLoading(true);
        const updated = await venueService.update(venueId, payload);
        syncVenue(updated);
        return updated;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to update venue";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [syncVenue],
  );

  const archiveVenue = useCallback(
    async (venueId: string) => {
      try {
        setError("");
        setIsLoading(true);
        const updated = await venueService.archive(venueId);
        syncVenue(updated);
        return updated;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to archive venue";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [syncVenue],
  );

  const loadLayouts = useCallback(async (venueId: string, status?: LayoutStatus) => {
    try {
      setError("");
      setIsLoading(true);
      const data = await venueService.findLayouts(venueId, status);
      setLayouts(data);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load venue layouts";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadLayout = useCallback(async (layoutId: string) => {
    try {
      setError("");
      setIsLoading(true);
      const data = await venueService.findLayout(layoutId);
      setLayout(data);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load layout";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createLayout = useCallback(
    async (venueId: string, payload: CreateVenueLayoutPayload) => {
      try {
        setError("");
        setIsLoading(true);
        const created = await venueService.createLayout(venueId, payload);
        setLayout(created);
        setLayouts((prev) => [created, ...prev]);
        setVenue((prev) =>
          prev?.id === venueId
            ? { ...prev, layouts: [created, ...(prev.layouts ?? [])] }
            : prev,
        );
        return created;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to create layout";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const updateLayout = useCallback(
    async (layoutId: string, payload: UpdateVenueLayoutPayload) => {
      try {
        setError("");
        setIsLoading(true);
        const updated = await venueService.updateLayout(layoutId, payload);
        syncLayout(updated);
        return updated;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to update layout";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [syncLayout],
  );

  const duplicateLayout = useCallback(
    async (layoutId: string, payload: DuplicateVenueLayoutPayload) => {
      try {
        setError("");
        setIsLoading(true);
        const created = await venueService.duplicateLayout(layoutId, payload);
        setLayout(created);
        setLayouts((prev) => [created, ...prev]);
        return created;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to duplicate layout";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const publishLayout = useCallback(
    async (layoutId: string, payload: PublishVenueLayoutPayload = {}) => {
      try {
        setError("");
        setIsLoading(true);
        const updated = await venueService.publishLayout(layoutId, payload);
        syncLayout(updated);
        return updated;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to publish layout";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [syncLayout],
  );

  const upsertSections = useCallback(
    async (layoutId: string, sections: UpsertVenueSectionPayload[]) => {
      try {
        setError("");
        setIsLoading(true);
        const result = await venueService.upsertSections(layoutId, sections);
        setLastSectionUpsert(result);

        if (layout?.id === layoutId) {
          await loadLayout(layoutId);
        }

        return result;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to upsert sections";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [layout?.id, loadLayout],
  );

  const upsertSeats = useCallback(
    async (layoutId: string, seats: UpsertVenueSeatPayload[]) => {
      try {
        setError("");
        setIsLoading(true);
        const result = await venueService.upsertSeats(layoutId, seats);
        setLastSeatUpsert(result);

        if (layout?.id === layoutId) {
          await loadLayout(layoutId);
        }

        return result;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to upsert seats";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [layout?.id, loadLayout],
  );

  return {
    venues,
    venue,
    layouts,
    layout,
    meta,
    lastSectionUpsert,
    lastSeatUpsert,
    isLoading,
    error,
    clearError,
    loadVenues,
    loadVenue,
    createVenue,
    updateVenue,
    archiveVenue,
    loadLayouts,
    loadLayout,
    createLayout,
    updateLayout,
    duplicateLayout,
    publishLayout,
    upsertSections,
    upsertSeats,
  };
}
