export type TicketTypeStatus = string & {};

export type TicketInventoryMode = string & {};

export type PricingRuleType =
  | "ABSOLUTE_PRICE"
  | "AMOUNT_ADJUSTMENT"
  | "PERCENT_ADJUSTMENT"
  | (string & {});

export interface TicketTypeRecord {
  id: string;
  eventId: string;
  code: string;
  name: string;
  description?: string | null;
  status?: TicketTypeStatus;
  inventoryMode?: TicketInventoryMode;
  basePrice: string | number;
  currency: string;
  totalInventory?: number | null;
  minPerOrder?: number | null;
  maxPerOrder?: number | null;
  maxPerUser?: number | null;
  salesStartsAt?: string | null;
  salesEndsAt?: string | null;
  requiresSeatSelection?: boolean;
  allowAutoAssign?: boolean;
  isHidden?: boolean;
  isTaxable?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface PricingRuleRecord {
  id: string;
  eventId: string;
  ticketTypeId: string;
  sessionId?: string | null;
  eventSectionConfigId?: string | null;
  ruleType: PricingRuleType;
  value: string | number;
  currency?: string | null;
  startsAt?: string | null;
  endsAt?: string | null;
  minQuantity?: number | null;
  maxQuantity?: number | null;
  priority?: number | null;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface TicketSectionAccessRecord {
  id: string;
  ticketTypeId: string;
  eventVenueConfigId: string;
  eventSectionConfigId: string;
  isActive?: boolean;
  priority?: number | null;
  allowAutoAssign?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface EffectivePriceResult {
  ticketTypeId: string;
  currency: string;
  unitPrice: number;
  quantity: number;
  total: number;
  appliedRuleId?: string | null;
}

export interface CreateTicketTypePayload {
  code: string;
  name: string;
  description?: string;
  status?: TicketTypeStatus;
  inventoryMode?: TicketInventoryMode;
  basePrice: string;
  currency: string;
  totalInventory?: number;
  minPerOrder?: number;
  maxPerOrder?: number;
  maxPerUser?: number;
  salesStartsAt?: string;
  salesEndsAt?: string;
  requiresSeatSelection?: boolean;
  allowAutoAssign?: boolean;
  isHidden?: boolean;
  isTaxable?: boolean;
}

export interface UpdateTicketTypePayload {
  code?: string;
  name?: string;
  description?: string | null;
  status?: TicketTypeStatus;
  inventoryMode?: TicketInventoryMode;
  basePrice?: string;
  currency?: string;
  totalInventory?: number | null;
  minPerOrder?: number | null;
  maxPerOrder?: number | null;
  maxPerUser?: number | null;
  salesStartsAt?: string | null;
  salesEndsAt?: string | null;
  requiresSeatSelection?: boolean;
  allowAutoAssign?: boolean;
  isHidden?: boolean;
  isTaxable?: boolean;
}

export interface CreatePricingRulePayload {
  ticketTypeId: string;
  sessionId?: string;
  eventSectionConfigId?: string;
  ruleType: PricingRuleType;
  value: string;
  currency?: string;
  startsAt?: string;
  endsAt?: string;
  minQuantity?: number;
  maxQuantity?: number;
  priority?: number;
  isActive?: boolean;
}

export interface CreateTicketSectionAccessPayload {
  ticketTypeId: string;
  eventVenueConfigId: string;
  eventSectionConfigId: string;
  isActive?: boolean;
  priority?: number;
  allowAutoAssign?: boolean;
}

export interface EffectivePriceQueryParams {
  ticketTypeId: string;
  quantity?: number;
  sessionId?: string;
  eventSectionConfigId?: string;
}
