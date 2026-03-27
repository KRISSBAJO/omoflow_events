import type { JsonValue } from "@/types/event";

export type AuditSeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | (string & {});

export interface AuditActorProfile {
  firstName?: string | null;
  lastName?: string | null;
  displayName?: string | null;
}

export interface AuditActorSummary {
  id: string;
  email?: string | null;
  username?: string | null;
  profile?: AuditActorProfile | null;
}

export interface AuditLogRecord {
  id: string;
  actorType?: string;
  actorUserId?: string | null;
  entityType: string;
  entityId: string;
  action: string;
  severity?: AuditSeverity;
  summary?: string | null;
  diff?: JsonValue | null;
  metadata?: JsonValue | null;
  createdAt?: string;
  updatedAt?: string;
  actor?: AuditActorSummary | null;
}

export interface AuditListResponse {
  items: AuditLogRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface AuditQueryParams {
  workspaceId?: string;
  eventId?: string;
  actorUserId?: string;
  entityType?: string;
  entityId?: string;
  action?: string;
  severity?: AuditSeverity;
  page?: number;
  pageSize?: number;
}
