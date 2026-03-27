"use client";

import { useCallback, useState } from "react";
import { seatmapService } from "@/services/seatmap.service";
import type {
  CreateSeatHoldPayload,
  CreateSeatHoldResult,
  GenerateSeatInventoryPayload,
  GenerateSeatInventoryResult,
  ReleaseExpiredHoldsResult,
  SeatInventoryQueryParams,
  SessionSeatInventoryRecord,
} from "@/types/seatmap";

export function useSeatmaps() {
  const [inventory, setInventory] = useState<SessionSeatInventoryRecord[]>([]);
  const [lastHoldResult, setLastHoldResult] =
    useState<CreateSeatHoldResult | null>(null);
  const [lastGenerationResult, setLastGenerationResult] =
    useState<GenerateSeatInventoryResult | null>(null);
  const [lastReleaseResult, setLastReleaseResult] =
    useState<ReleaseExpiredHoldsResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const clearError = useCallback(() => {
    setError("");
  }, []);

  const loadInventory = useCallback(
    async (sessionId: string, params: SeatInventoryQueryParams = {}) => {
      try {
        setError("");
        setIsLoading(true);
        const data = await seatmapService.listInventory(sessionId, params);
        setInventory(data);
        return data;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to load seat inventory";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const generateInventory = useCallback(
    async (eventId: string, payload: GenerateSeatInventoryPayload = {}) => {
      try {
        setError("");
        setIsLoading(true);
        const result = await seatmapService.generateInventory(eventId, payload);
        setLastGenerationResult(result);
        return result;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to generate seat inventory";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const holdSeats = useCallback(async (payload: CreateSeatHoldPayload) => {
    try {
      setError("");
      setIsLoading(true);
      const result = await seatmapService.holdSeats(payload);
      setLastHoldResult(result);

      setInventory((prev) =>
        prev.map((item) =>
          payload.sessionSeatInventoryIds.includes(item.id)
            ? {
                ...item,
                status: "HELD",
                holds: [
                  ...(item.holds ?? []),
                  ...result.holds.filter(
                    (hold) => hold.sessionSeatInventoryId === item.id,
                  ),
                ],
              }
            : item,
        ),
      );

      return result;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to hold seats";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const releaseExpiredHolds = useCallback(async () => {
    try {
      setError("");
      setIsLoading(true);
      const result = await seatmapService.releaseExpiredHolds();
      setLastReleaseResult(result);
      return result;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to release expired holds";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    inventory,
    lastHoldResult,
    lastGenerationResult,
    lastReleaseResult,
    isLoading,
    error,
    clearError,
    loadInventory,
    generateInventory,
    holdSeats,
    releaseExpiredHolds,
  };
}
