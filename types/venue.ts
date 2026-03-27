import type { JsonValue } from "@/types/event";

export type VenueStatus =
  | "DRAFT"
  | "ACTIVE"
  | "ARCHIVED"
  | (string & {});

export type VenueType = "HALL" | "ARENA" | "OUTDOOR" | "CLUB" | (string & {});

export type LayoutStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED" | (string & {});

export type SectionKind =
  | "STANDARD"
  | "VIP"
  | "GA"
  | (string & {});

export type SeatKind = "STANDARD" | "VIP" | "ACCESSIBLE" | (string & {});

export interface VenueRowRecord {
  id: string;
  sectionId?: string;
  label: string;
  sortOrder?: number | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface VenueSeatRecord {
  id: string;
  layoutId?: string;
  sectionId: string;
  rowId?: string | null;
  label: string;
  seatNumber?: string | null;
  sortOrder?: number | null;
  x?: number | null;
  y?: number | null;
  width?: number | null;
  height?: number | null;
  rotation?: number | null;
  kind?: SeatKind;
  isAccessible?: boolean;
  isCompanion?: boolean;
  isObstructedView?: boolean;
  metadata?: JsonValue | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface VenueSectionRecord {
  id: string;
  layoutId?: string;
  code?: string | null;
  name: string;
  kind?: SectionKind;
  colorHex?: string | null;
  sortOrder?: number | null;
  capacity?: number | null;
  isGeneralAdmission?: boolean;
  metadata?: JsonValue | null;
  rows?: VenueRowRecord[];
  seats?: VenueSeatRecord[];
  createdAt?: string;
  updatedAt?: string;
}

export interface VenueLayoutRecord {
  id: string;
  venueId: string;
  name: string;
  version: number;
  status: LayoutStatus;
  isDefault?: boolean;
  canvasWidth?: number | null;
  canvasHeight?: number | null;
  backgroundImageUrl?: string | null;
  metadata?: JsonValue | null;
  publishedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
  venue?: VenueRecord | null;
  sections?: VenueSectionRecord[];
  seats?: VenueSeatRecord[];
  _count?: {
    sections?: number;
    seats?: number;
  };
}

export interface VenueRecord {
  id: string;
  slug: string;
  name: string;
  status: VenueStatus;
  type: VenueType;
  description?: string | null;
  addressLine1?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  stateRegion?: string | null;
  postalCode?: string | null;
  countryCode?: string | null;
  timezone?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  maxCapacity?: number | null;
  standingCapacity?: number | null;
  parkingInfo?: string | null;
  metadata?: JsonValue | null;
  createdAt?: string;
  updatedAt?: string;
  layouts?: VenueLayoutRecord[];
  _count?: {
    layouts?: number;
  };
}

export interface VenueListResponse {
  items: VenueRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface VenueQueryParams {
  q?: string;
  status?: VenueStatus;
  type?: VenueType;
  page?: number;
  pageSize?: number;
}

export interface CreateVenuePayload {
  name: string;
  slug?: string;
  status?: VenueStatus;
  type?: VenueType;
  description?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  stateRegion?: string;
  postalCode?: string;
  countryCode?: string;
  timezone?: string;
  latitude?: number;
  longitude?: number;
  maxCapacity?: number;
  standingCapacity?: number;
  parkingInfo?: string;
  metadata?: Record<string, unknown>;
}

export interface UpdateVenuePayload {
  name?: string;
  slug?: string;
  status?: VenueStatus;
  type?: VenueType;
  description?: string | null;
  addressLine1?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  stateRegion?: string | null;
  postalCode?: string | null;
  countryCode?: string | null;
  timezone?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  maxCapacity?: number | null;
  standingCapacity?: number | null;
  parkingInfo?: string | null;
  metadata?: Record<string, unknown> | null;
}

export interface CreateVenueLayoutPayload {
  name: string;
  version?: number;
  status?: LayoutStatus;
  isDefault?: boolean;
  canvasWidth?: number;
  canvasHeight?: number;
  backgroundImageUrl?: string;
  metadata?: Record<string, unknown>;
}

export interface UpdateVenueLayoutPayload {
  name?: string;
  version?: number;
  status?: LayoutStatus;
  isDefault?: boolean;
  canvasWidth?: number | null;
  canvasHeight?: number | null;
  backgroundImageUrl?: string | null;
  metadata?: Record<string, unknown> | null;
}

export interface DuplicateVenueLayoutPayload {
  name: string;
  version?: number;
}

export interface PublishVenueLayoutPayload {
  setAsDefault?: boolean;
}

export interface UpsertVenueRowPayload {
  id?: string;
  label: string;
  sortOrder?: number;
}

export interface UpsertVenueSectionPayload {
  id?: string;
  code?: string;
  name: string;
  kind?: SectionKind;
  colorHex?: string;
  sortOrder?: number;
  capacity?: number;
  isGeneralAdmission?: boolean;
  metadata?: Record<string, unknown>;
  rows?: UpsertVenueRowPayload[];
}

export interface UpsertVenueSeatPayload {
  id?: string;
  sectionId: string;
  rowId?: string;
  label: string;
  seatNumber?: string;
  sortOrder?: number;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  rotation?: number;
  kind?: SeatKind;
  isAccessible?: boolean;
  isCompanion?: boolean;
  isObstructedView?: boolean;
  metadata?: Record<string, unknown>;
}

export interface LayoutSectionUpsertResult {
  sectionId: string;
  rowCount: number;
}

export interface LayoutSeatUpsertResult {
  layoutId: string;
  count: number;
  seatIds: string[];
}
