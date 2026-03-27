export type SeatInventoryStatus =
  | "AVAILABLE"
  | "HELD"
  | "SOLD"
  | "BLOCKED"
  | (string & {});

export type SeatHoldStatus =
  | "ACTIVE"
  | "EXPIRED"
  | "RELEASED"
  | (string & {});

export interface VenueSectionSummary {
  id: string;
  name?: string | null;
  code?: string | null;
  sortOrder?: number | null;
}

export interface VenueRowSummary {
  id: string;
  name?: string | null;
  sortOrder?: number | null;
}

export interface VenueSeatSummary {
  id: string;
  label?: string | null;
  seatNumber?: string | null;
  sortOrder?: number | null;
  section?: VenueSectionSummary | null;
  row?: VenueRowSummary | null;
}

export interface SeatHoldRecord {
  id: string;
  sessionSeatInventoryId: string;
  sessionId: string;
  userId?: string | null;
  bookingId?: string | null;
  status?: SeatHoldStatus;
  expiresAt: string;
  releasedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface SessionSeatInventoryRecord {
  id: string;
  eventId: string;
  sessionId: string;
  eventVenueConfigId?: string;
  eventSectionConfigId?: string;
  venueSeatId?: string;
  status: SeatInventoryStatus;
  currency?: string | null;
  createdAt?: string;
  updatedAt?: string;
  venueSeat?: VenueSeatSummary | null;
  holds?: SeatHoldRecord[];
}

export interface GenerateSeatInventoryPayload {
  sessionId?: string;
}

export interface GenerateSeatInventoryResult {
  sessions: number;
  processedSeats: number;
}

export interface CreateSeatHoldPayload {
  sessionId: string;
  eventId: string;
  sessionSeatInventoryIds: string[];
  bookingId?: string;
}

export interface CreateSeatHoldResult {
  expiresAt: string;
  holds: SeatHoldRecord[];
}

export interface ReleaseExpiredHoldsResult {
  released: number;
}

export interface SeatInventoryQueryParams {
  status?: string;
}
