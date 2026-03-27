"use client";

import { useCallback, useState } from "react";
import { ticketingService } from "@/services/ticketing.service";
import type {
  CreatePricingRulePayload,
  CreateTicketSectionAccessPayload,
  CreateTicketTypePayload,
  EffectivePriceQueryParams,
  EffectivePriceResult,
  PricingRuleRecord,
  TicketSectionAccessRecord,
  TicketTypeRecord,
  UpdateTicketTypePayload,
} from "@/types/ticketing";

export function useTicketing() {
  const [ticketTypes, setTicketTypes] = useState<TicketTypeRecord[]>([]);
  const [pricingRules, setPricingRules] = useState<PricingRuleRecord[]>([]);
  const [lastSectionAccess, setLastSectionAccess] =
    useState<TicketSectionAccessRecord | null>(null);
  const [lastPriceResult, setLastPriceResult] =
    useState<EffectivePriceResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const clearError = useCallback(() => {
    setError("");
  }, []);

  const loadTicketTypes = useCallback(async (eventId: string) => {
    try {
      setError("");
      setIsLoading(true);
      const data = await ticketingService.listTicketTypes(eventId);
      setTicketTypes(data);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load ticket types";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createTicketType = useCallback(
    async (eventId: string, payload: CreateTicketTypePayload) => {
      try {
        setError("");
        setIsLoading(true);
        const created = await ticketingService.createTicketType(eventId, payload);
        setTicketTypes((prev) => [created, ...prev]);
        return created;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to create ticket type";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const updateTicketType = useCallback(
    async (ticketTypeId: string, payload: UpdateTicketTypePayload) => {
      try {
        setError("");
        setIsLoading(true);
        const updated = await ticketingService.updateTicketType(
          ticketTypeId,
          payload,
        );
        setTicketTypes((prev) =>
          prev.map((item) => (item.id === ticketTypeId ? updated : item)),
        );
        return updated;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to update ticket type";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const loadPricingRules = useCallback(async (eventId: string) => {
    try {
      setError("");
      setIsLoading(true);
      const data = await ticketingService.listPricingRules(eventId);
      setPricingRules(data);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load pricing rules";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createPricingRule = useCallback(
    async (eventId: string, payload: CreatePricingRulePayload) => {
      try {
        setError("");
        setIsLoading(true);
        const created = await ticketingService.createPricingRule(eventId, payload);
        setPricingRules((prev) => [created, ...prev]);
        return created;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to create pricing rule";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const attachSection = useCallback(
    async (payload: CreateTicketSectionAccessPayload) => {
      try {
        setError("");
        setIsLoading(true);
        const created = await ticketingService.attachSection(payload);
        setLastSectionAccess(created);
        return created;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to attach section";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const computeEffectivePrice = useCallback(
    async (eventId: string, params: EffectivePriceQueryParams) => {
      try {
        setError("");
        setIsLoading(true);
        const result = await ticketingService.computeEffectivePrice(
          eventId,
          params,
        );
        setLastPriceResult(result);
        return result;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to compute price";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  return {
    ticketTypes,
    pricingRules,
    lastSectionAccess,
    lastPriceResult,
    isLoading,
    error,
    clearError,
    loadTicketTypes,
    createTicketType,
    updateTicketType,
    loadPricingRules,
    createPricingRule,
    attachSection,
    computeEffectivePrice,
  };
}
