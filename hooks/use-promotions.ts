"use client";

import { useCallback, useState } from "react";
import { promotionService } from "@/services/promotion.service";
import type {
  CreatePromotionCampaignPayload,
  CreatePromotionCodePayload,
  PromotionCampaignRecord,
  PromotionCodeRecord,
  PromotionValidationPayload,
  PromotionValidationResult,
  UpdatePromotionCampaignPayload,
  UpdatePromotionCodePayload,
} from "@/types/promotion";

export function usePromotions() {
  const [campaigns, setCampaigns] = useState<PromotionCampaignRecord[]>([]);
  const [campaign, setCampaign] = useState<PromotionCampaignRecord | null>(null);
  const [codes, setCodes] = useState<PromotionCodeRecord[]>([]);
  const [lastValidation, setLastValidation] =
    useState<PromotionValidationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const clearError = useCallback(() => {
    setError("");
  }, []);

  const validatePromotion = useCallback(
    async (payload: PromotionValidationPayload) => {
      try {
        setError("");
        setIsLoading(true);
        const result = await promotionService.validate(payload);
        setLastValidation(result);
        return result;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to validate promotion";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const quotePromotion = useCallback(
    async (payload: PromotionValidationPayload) => {
      try {
        setError("");
        setIsLoading(true);
        const result = await promotionService.quote(payload);
        setLastValidation(result);
        return result;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to quote promotion";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const loadCampaigns = useCallback(async (workspaceId: string) => {
    try {
      setError("");
      setIsLoading(true);
      const data = await promotionService.listCampaigns(workspaceId);
      setCampaigns(data);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load campaigns";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadCampaign = useCallback(async (campaignId: string) => {
    try {
      setError("");
      setIsLoading(true);
      const data = await promotionService.getCampaign(campaignId);
      setCampaign(data);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load campaign";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createCampaign = useCallback(
    async (payload: CreatePromotionCampaignPayload) => {
      try {
        setError("");
        setIsLoading(true);
        const created = await promotionService.createCampaign(payload);
        setCampaign(created);
        setCampaigns((prev) => [created, ...prev]);
        return created;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to create campaign";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const updateCampaign = useCallback(
    async (campaignId: string, payload: UpdatePromotionCampaignPayload) => {
      try {
        setError("");
        setIsLoading(true);
        const updated = await promotionService.updateCampaign(campaignId, payload);
        setCampaign((prev) => (prev?.id === campaignId ? updated : prev));
        setCampaigns((prev) =>
          prev.map((item) => (item.id === campaignId ? updated : item)),
        );
        return updated;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to update campaign";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const activateCampaign = useCallback(async (campaignId: string) => {
    try {
      setError("");
      setIsLoading(true);
      const updated = await promotionService.activateCampaign(campaignId);
      setCampaign((prev) => (prev?.id === campaignId ? updated : prev));
      setCampaigns((prev) =>
        prev.map((item) => (item.id === campaignId ? updated : item)),
      );
      return updated;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to activate campaign";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deactivateCampaign = useCallback(async (campaignId: string) => {
    try {
      setError("");
      setIsLoading(true);
      const updated = await promotionService.deactivateCampaign(campaignId);
      setCampaign((prev) => (prev?.id === campaignId ? updated : prev));
      setCampaigns((prev) =>
        prev.map((item) => (item.id === campaignId ? updated : item)),
      );
      return updated;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to deactivate campaign";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadCodes = useCallback(async (campaignId: string) => {
    try {
      setError("");
      setIsLoading(true);
      const data = await promotionService.listCodes(campaignId);
      setCodes(data);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load codes";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createCode = useCallback(
    async (campaignId: string, payload: CreatePromotionCodePayload) => {
      try {
        setError("");
        setIsLoading(true);
        const created = await promotionService.createCode(campaignId, payload);
        setCodes((prev) => [created, ...prev]);
        return created;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to create promotion code";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const updateCode = useCallback(
    async (codeId: string, payload: UpdatePromotionCodePayload) => {
      try {
        setError("");
        setIsLoading(true);
        const updated = await promotionService.updateCode(codeId, payload);
        setCodes((prev) =>
          prev.map((item) => (item.id === codeId ? updated : item)),
        );
        return updated;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to update promotion code";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  return {
    campaigns,
    campaign,
    codes,
    lastValidation,
    isLoading,
    error,
    clearError,
    validatePromotion,
    quotePromotion,
    loadCampaigns,
    loadCampaign,
    createCampaign,
    updateCampaign,
    activateCampaign,
    deactivateCampaign,
    loadCodes,
    createCode,
    updateCode,
  };
}
