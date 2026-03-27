export type DiscountType = "FIXED_AMOUNT" | "PERCENTAGE" | (string & {});

export type PromotionStatus = "DRAFT" | "ACTIVE" | "INACTIVE" | (string & {});

export type PromotionCodeStatus =
  | "ACTIVE"
  | "INACTIVE"
  | "EXPIRED"
  | (string & {});

export interface PromotionEventScopeRecord {
  id?: string;
  eventId: string;
  event?: {
    id: string;
    title?: string | null;
    slug?: string | null;
  } | null;
}

export interface PromotionTicketScopeRecord {
  id?: string;
  ticketTypeId: string;
  ticketType?: {
    id: string;
    code?: string | null;
    name?: string | null;
  } | null;
}

export interface PromotionCodeRecord {
  id: string;
  campaignId: string;
  code: string;
  status?: PromotionCodeStatus;
  usageLimit?: number | null;
  perUserLimit?: number | null;
  startsAt?: string | null;
  endsAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface PromotionCampaignRecord {
  id: string;
  workspaceId: string;
  createdByUserId?: string | null;
  name: string;
  slug: string;
  description?: string | null;
  status?: PromotionStatus;
  discountType: DiscountType;
  discountValue: string | number;
  currency?: string | null;
  startsAt?: string | null;
  endsAt?: string | null;
  minOrderAmount?: string | number | null;
  usageLimit?: number | null;
  perUserLimit?: number | null;
  stackable?: boolean;
  firstTimeBuyersOnly?: boolean;
  isPublic?: boolean;
  isAutoApply?: boolean;
  createdAt?: string;
  updatedAt?: string;
  workspace?: {
    id: string;
    name?: string | null;
  } | null;
  codes?: PromotionCodeRecord[];
  eventScopes?: PromotionEventScopeRecord[];
  ticketScopes?: PromotionTicketScopeRecord[];
}

export interface PromotionValidationItem {
  ticketTypeId: string;
  quantity: number;
}

export interface ValidatePromotionPayload {
  workspaceId: string;
  eventId: string;
  code?: string;
  items?: PromotionValidationItem[];
}

export type PromotionValidationPayload = ValidatePromotionPayload;

export interface PromotionValidationLineItem {
  ticketTypeId: string;
  quantity: number;
  unitPrice: string | number;
  lineSubtotal: string | number;
}

export interface PromotionValidationResult {
  valid: boolean;
  reason?: string;
  campaignId?: string;
  codeId?: string | null;
  code?: string | null;
  subtotal: string | number;
  currency: string;
  discountAmount: string | number;
  total: string | number;
  lineItems?: PromotionValidationLineItem[];
}

export interface CreatePromotionCampaignPayload {
  workspaceId: string;
  name: string;
  slug?: string;
  description?: string;
  discountType: DiscountType;
  discountValue: number;
  currency?: string;
  startsAt?: string;
  endsAt?: string;
  minOrderAmount?: number;
  usageLimit?: number;
  perUserLimit?: number;
  stackable?: boolean;
  firstTimeBuyersOnly?: boolean;
  isPublic?: boolean;
  isAutoApply?: boolean;
  eventIds?: string[];
  ticketTypeIds?: string[];
}

export interface UpdatePromotionCampaignPayload {
  name?: string;
  slug?: string;
  description?: string | null;
  discountValue?: number;
  currency?: string | null;
  startsAt?: string | null;
  endsAt?: string | null;
  minOrderAmount?: number | null;
  usageLimit?: number | null;
  perUserLimit?: number | null;
  stackable?: boolean;
  firstTimeBuyersOnly?: boolean;
  isPublic?: boolean;
  isAutoApply?: boolean;
}

export interface CreatePromotionCodePayload {
  code: string;
  usageLimit?: number;
  perUserLimit?: number;
  startsAt?: string;
  endsAt?: string;
}

export interface UpdatePromotionCodePayload {
  status?: PromotionCodeStatus;
  usageLimit?: number | null;
  perUserLimit?: number | null;
  startsAt?: string | null;
  endsAt?: string | null;
}
