export type EventStatus =
  | "DRAFT"
  | "REVIEW"
  | "PUBLISHED"
  | "SALES_OPEN"
  | "SALES_PAUSED"
  | "SALES_CLOSED"
  | "CANCELLED"
  | "COMPLETED"
  | "ARCHIVED";

export type EventVisibility = "PUBLIC" | "UNLISTED" | "PRIVATE";

export type SeatingMode =
  | "GENERAL_ADMISSION"
  | "RESERVED_SEATING"
  | "HYBRID";

export type SessionStatus =
  | "SCHEDULED"
  | "LIVE"
  | "ENDED"
  | "POSTPONED"
  | "CANCELLED"
  | "SOLD_OUT";

export type EventSort = "newest" | "upcoming" | "featured" | "trending";

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | { [key: string]: JsonValue }
  | JsonValue[];

export interface EventCategorySummary {
  id: string;
  name?: string;
  slug?: string;
  isActive?: boolean;
}

export interface EventOrganizerProfileSummary {
  firstName?: string | null;
  lastName?: string | null;
  displayName?: string | null;
}

export interface EventOrganizerSummary {
  id: string;
  email: string;
  profile?: EventOrganizerProfileSummary | null;
}

export interface EventSessionRecord {
  id: string;
  eventId: string;
  name?: string | null;
  startsAt: string;
  endsAt: string;
  timezone?: string | null;
  salesStartsAt?: string | null;
  salesEndsAt?: string | null;
  capacityOverride?: number | null;
  externalReference?: string | null;
  status?: SessionStatus;
  metadata?: JsonValue | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface EventRecord {
  id: string;
  organizerId: string;
  workspaceId?: string | null;
  categoryId?: string | null;
  slug: string;
  title: string;
  summary?: string | null;
  description?: string | null;
  coverImageUrl?: string | null;
  visibility: EventVisibility;
  seatingMode: SeatingMode;
  status: EventStatus;
  currency: string;
  timezone: string;
  isOnline: boolean;
  countryCode?: string | null;
  stateCode?: string | null;
  cityName?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  tags: string[];
  featured?: boolean;
  trendingScore?: number | null;
  salesStartsAt?: string | null;
  salesEndsAt?: string | null;
  publishedAt?: string | null;
  cancelledAt?: string | null;
  nextSessionAt?: string | null;
  metadata?: JsonValue | null;
  createdAt?: string;
  updatedAt?: string;

  category?: EventCategorySummary | null;
  organizer?: EventOrganizerSummary | null;
  sessions: EventSessionRecord[];

  distanceKm?: number | null;
}

export interface EventsListResponse {
  items: EventRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CreateEventSessionPayload {
  name?: string;
  startsAt: string;
  endsAt: string;
  timezone?: string;
  salesStartsAt?: string;
  salesEndsAt?: string;
  capacityOverride?: number;
  externalReference?: string;
  metadata?: Record<string, JsonValue> | null;
}

export interface UpdateEventSessionPayload {
  name?: string;
  startsAt?: string;
  endsAt?: string;
  timezone?: string;
  salesStartsAt?: string | null;
  salesEndsAt?: string | null;
  capacityOverride?: number | null;
  externalReference?: string | null;
  metadata?: Record<string, JsonValue> | null;
}

export interface CreateEventPayload {
  title: string;
  categoryId?: string;
  slug?: string;
  summary?: string;
  description?: string;
  coverImageUrl?: string;
  visibility?: EventVisibility;
  seatingMode?: SeatingMode;
  currency: string;
  timezone: string;
  isOnline?: boolean;
  countryCode?: string;
  stateCode?: string;
  cityName?: string;
  latitude?: number;
  longitude?: number;
  tags?: string[];
  salesStartsAt?: string;
  salesEndsAt?: string;
  metadata?: Record<string, JsonValue> | null;
  sessions?: CreateEventSessionPayload[];
}

export interface UpdateEventPayload {
  title?: string;
  categoryId?: string | null;
  slug?: string;
  summary?: string | null;
  description?: string | null;
  coverImageUrl?: string | null;
  visibility?: EventVisibility;
  seatingMode?: SeatingMode;
  currency?: string;
  timezone?: string;
  isOnline?: boolean;
  countryCode?: string | null;
  stateCode?: string | null;
  cityName?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  tags?: string[];
  salesStartsAt?: string | null;
  salesEndsAt?: string | null;
  metadata?: Record<string, JsonValue> | null;
}

export interface PublishEventPayload {
  publishedAt?: string;
}

export interface CancelEventPayload {
  reason?: string;
}

export interface EventQueryParams {
  q?: string;
  status?: EventStatus;
  visibility?: EventVisibility;
  organizerId?: string;
  categoryId?: string;
  countryCode?: string;
  stateCode?: string;
  cityName?: string;
  isOnline?: boolean;
  seatingMode?: SeatingMode;
  featured?: boolean;
  upcomingOnly?: boolean;
  from?: string;
  to?: string;
  lat?: number;
  lng?: number;
  radiusKm?: number;
  sort?: EventSort;
  page?: number;
  pageSize?: number;
}