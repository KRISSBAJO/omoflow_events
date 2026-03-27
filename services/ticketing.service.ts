import { apiRequest } from "@/lib/api-client";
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

export const ticketingService = {
  async createTicketType(eventId: string, payload: CreateTicketTypePayload) {
    return apiRequest<TicketTypeRecord>(
      `/ticketing/events/${eventId}/ticket-types`,
      {
        method: "POST",
        auth: true,
        body: JSON.stringify(payload),
      },
    );
  },

  async listTicketTypes(eventId: string) {
    return apiRequest<TicketTypeRecord[]>(
      `/ticketing/events/${eventId}/ticket-types`,
      {
        method: "GET",
        auth: true,
      },
    );
  },

  async updateTicketType(ticketTypeId: string, payload: UpdateTicketTypePayload) {
    return apiRequest<TicketTypeRecord>(`/ticketing/ticket-types/${ticketTypeId}`, {
      method: "PATCH",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async createPricingRule(eventId: string, payload: CreatePricingRulePayload) {
    return apiRequest<PricingRuleRecord>(
      `/ticketing/events/${eventId}/pricing-rules`,
      {
        method: "POST",
        auth: true,
        body: JSON.stringify(payload),
      },
    );
  },

  async listPricingRules(eventId: string) {
    return apiRequest<PricingRuleRecord[]>(
      `/ticketing/events/${eventId}/pricing-rules`,
      {
        method: "GET",
        auth: true,
      },
    );
  },

  async attachSection(payload: CreateTicketSectionAccessPayload) {
    return apiRequest<TicketSectionAccessRecord>("/ticketing/section-access", {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async computeEffectivePrice(
    eventId: string,
    params: EffectivePriceQueryParams,
  ) {
    return apiRequest<EffectivePriceResult>(
      `/ticketing/events/${eventId}/effective-price${buildQueryString(params)}`,
      {
        method: "GET",
        auth: true,
      },
    );
  },
};
