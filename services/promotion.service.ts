import { apiRequest } from "@/lib/api-client";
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

export const promotionService = {
  async validate(payload: PromotionValidationPayload) {
    return apiRequest<PromotionValidationResult>("/public/promotions/validate", {
      method: "POST",
      auth: false,
      body: JSON.stringify(payload),
    });
  },

  async quote(payload: PromotionValidationPayload) {
    return apiRequest<PromotionValidationResult>("/public/promotions/quote", {
      method: "POST",
      auth: false,
      body: JSON.stringify(payload),
    });
  },

  async createCampaign(payload: CreatePromotionCampaignPayload) {
    return apiRequest<PromotionCampaignRecord>("/admin/promotions", {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async listCampaigns(workspaceId: string) {
    return apiRequest<PromotionCampaignRecord[]>(
      `/admin/promotions${buildQueryString({ workspaceId })}`,
      {
        method: "GET",
        auth: true,
      },
    );
  },

  async getCampaign(campaignId: string) {
    return apiRequest<PromotionCampaignRecord>(`/admin/promotions/${campaignId}`, {
      method: "GET",
      auth: true,
    });
  },

  async updateCampaign(
    campaignId: string,
    payload: UpdatePromotionCampaignPayload,
  ) {
    return apiRequest<PromotionCampaignRecord>(`/admin/promotions/${campaignId}`, {
      method: "PATCH",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async activateCampaign(campaignId: string) {
    return apiRequest<PromotionCampaignRecord>(
      `/admin/promotions/${campaignId}/activate`,
      {
        method: "POST",
        auth: true,
      },
    );
  },

  async deactivateCampaign(campaignId: string) {
    return apiRequest<PromotionCampaignRecord>(
      `/admin/promotions/${campaignId}/deactivate`,
      {
        method: "POST",
        auth: true,
      },
    );
  },

  async createCode(campaignId: string, payload: CreatePromotionCodePayload) {
    return apiRequest<PromotionCodeRecord>(`/admin/promotions/${campaignId}/codes`, {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async listCodes(campaignId: string) {
    return apiRequest<PromotionCodeRecord[]>(
      `/admin/promotions/${campaignId}/codes`,
      {
        method: "GET",
        auth: true,
      },
    );
  },

  async updateCode(codeId: string, payload: UpdatePromotionCodePayload) {
    return apiRequest<PromotionCodeRecord>(`/admin/promotions/codes/${codeId}`, {
      method: "PATCH",
      auth: true,
      body: JSON.stringify(payload),
    });
  },
};
