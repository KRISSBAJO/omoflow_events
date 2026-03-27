"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  RefreshCcw,
  Search,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";

import { AdminShell } from "@/components/admin/admin-shell";
import { AdminPanelCard, AdminSimpleNotice } from "@/components/admin/admin-ui";
import { useAudit } from "@/hooks/use-audit";
import { useEvents } from "@/hooks/use-events";
import { useUsers } from "@/hooks/use-users";
import { useAuthStore } from "@/store/use-auth-store";
import type {
  AuditLogRecord,
  AuditQueryParams,
  AuditSeverity,
} from "@/types/audit";
import type { EventRecord } from "@/types/event";

type DraftFilters = {
  workspaceId: string;
  eventId: string;
  actorUserId: string;
  entityType: string;
  entityId: string;
  action: string;
  severity: "ALL" | AuditSeverity;
  pageSize: number;
};

const DEFAULT_FILTERS: DraftFilters = {
  workspaceId: "",
  eventId: "",
  actorUserId: "",
  entityType: "",
  entityId: "",
  action: "",
  severity: "ALL",
  pageSize: 20,
};

const SEVERITY_OPTIONS: AuditSeverity[] = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "CRITICAL",
];

const SEEDED_ENTITY_TYPES = [
  "WORKSPACE",
  "WORKSPACE_MEMBER",
  "WORKSPACE_INVITATION",
  "PROMOTION_CAMPAIGN",
  "PROMOTION_CODE",
  "EVENT",
  "EVENT_SESSION",
  "EventVenueConfig",
  "TicketType",
  "PricingRule",
  "TicketSectionAccess",
  "Booking",
  "PaymentIntent",
  "Refund",
] as const;

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function formatDateTime(value?: string | null) {
  if (!value) {
    return "No timestamp";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString();
}

function severityTone(severity?: string) {
  switch (severity) {
    case "CRITICAL":
      return "bg-rose-100 text-rose-700 border-rose-200";
    case "HIGH":
      return "bg-orange-100 text-orange-700 border-orange-200";
    case "MEDIUM":
      return "bg-amber-100 text-amber-700 border-amber-200";
    case "LOW":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    default:
      return "bg-slate-50 text-slate-700 border-slate-200";
  }
}

function actorLabel(log: AuditLogRecord) {
  const actor = log.actor;

  if (!actor) {
    return log.actorType || "System";
  }

  const profileName =
    actor.profile?.displayName ||
    [actor.profile?.firstName, actor.profile?.lastName]
      .filter(Boolean)
      .join(" ")
      .trim();

  return profileName || actor.username || actor.email || actor.id;
}

function actorSubLabel(log: AuditLogRecord) {
  const actor = log.actor;

  if (!actor) {
    return log.actorType || "SYSTEM";
  }

  return actor.email || actor.username || actor.id;
}

function entityDisplay(
  log: AuditLogRecord,
  eventMap: Record<string, EventRecord>,
) {
  if (log.entityType === "EVENT") {
    return eventMap[log.entityId]?.title || log.entityId;
  }

  return log.entityId;
}

function jsonText(value: unknown) {
  if (value == null) {
    return "No structured data available.";
  }

  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

function buildAppliedFilters(
  filters: DraftFilters,
  page = 1,
): AuditQueryParams {
  return {
    workspaceId: filters.workspaceId || undefined,
    eventId: filters.eventId || undefined,
    actorUserId: filters.actorUserId || undefined,
    entityType: filters.entityType || undefined,
    entityId: filters.entityId || undefined,
    action: filters.action || undefined,
    severity: filters.severity === "ALL" ? undefined : filters.severity,
    page,
    pageSize: filters.pageSize,
  };
}

export function AdminAuditPage() {
  const { user, isAuthenticated, isHydrated } = useAuthStore();
  const { logs, meta, isLoading, error, loadAuditLogs } = useAudit();
  const { users, error: usersError, loadUsers } = useUsers();
  const { events, error: eventsError, loadEvents } = useEvents();

  const [filters, setFilters] = useState<DraftFilters>(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState<AuditQueryParams>(
    buildAppliedFilters(DEFAULT_FILTERS),
  );
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);

  const roles = useMemo(
    () => (Array.isArray(user?.roles) ? user.roles : []),
    [user?.roles],
  );
  const permissions = useMemo(
    () => (Array.isArray(user?.permissions) ? user.permissions : []),
    [user?.permissions],
  );

  const canAccessAdmin =
    roles.includes("SUPER_ADMIN") ||
    roles.includes("ADMIN") ||
    permissions.includes("platform.admin") ||
    permissions.includes("*") ||
    permissions.includes("iam.audit.read");

  useEffect(() => {
    if (!isHydrated || !isAuthenticated || !canAccessAdmin) {
      return;
    }

    void loadUsers().catch(() => undefined);
    void loadEvents({ pageSize: 100 }).catch(() => undefined);
  }, [canAccessAdmin, isAuthenticated, isHydrated, loadEvents, loadUsers]);

  useEffect(() => {
    if (!isHydrated || !isAuthenticated || !canAccessAdmin) {
      return;
    }

    void loadAuditLogs(appliedFilters).catch(() => undefined);
  }, [
    appliedFilters,
    canAccessAdmin,
    isAuthenticated,
    isHydrated,
    loadAuditLogs,
  ]);

  useEffect(() => {
    if (!logs.length) {
      setSelectedLogId(null);
      return;
    }

    if (!selectedLogId || !logs.some((log) => log.id === selectedLogId)) {
      setSelectedLogId(logs[0].id);
    }
  }, [logs, selectedLogId]);

  const eventMap = useMemo(
    () =>
      Object.fromEntries(events.map((event) => [event.id, event])) as Record<
        string,
        EventRecord
      >,
    [events],
  );

  const selectedLog = useMemo(
    () => logs.find((log) => log.id === selectedLogId) ?? null,
    [logs, selectedLogId],
  );

  const workspaceSuggestions = useMemo(() => {
    const ids = events
      .map((event) => event.workspaceId)
      .filter((value): value is string => Boolean(value));

    return [...new Set(ids)].sort();
  }, [events]);

  const entityTypeOptions = useMemo(() => {
    const types = logs.map((log) => log.entityType);
    return [...new Set([...SEEDED_ENTITY_TYPES, ...types])].sort();
  }, [logs]);

  const metrics = useMemo(() => {
    const criticalHigh = logs.filter(
      (log) => log.severity === "CRITICAL" || log.severity === "HIGH",
    ).length;
    const uniqueActors = new Set(
      logs.map((log) => log.actorUserId || actorLabel(log)),
    ).size;
    const entityFamilies = new Set(logs.map((log) => log.entityType)).size;
    const activeFilters = [
      filters.workspaceId,
      filters.eventId,
      filters.actorUserId,
      filters.entityType,
      filters.entityId,
      filters.action,
      filters.severity !== "ALL" ? filters.severity : "",
    ].filter(Boolean).length;

    return {
      visible: logs.length,
      criticalHigh,
      uniqueActors,
      entityFamilies,
      activeFilters,
    };
  }, [filters, logs]);

  if (!isHydrated || !isAuthenticated) {
    return (
      <AdminShell
        activeSection="audit"
        title="Audit Trail"
        description="Review platform actions, inspect privileged changes, and track who touched what across the system."
      >
        <AdminPanelCard
          title="Sign in required"
          description="Platform audit activity is only available to authenticated admin operators."
        >
          <div className="rounded-[26px] border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
            <p className="text-base font-semibold text-slate-950">
              Continue to admin access
            </p>
            <p className="mx-auto mt-2 max-w-2xl text-sm leading-7 text-slate-500">
              Sign in to investigate system events, privilege changes,
              operational anomalies, and workspace-level audit history.
            </p>
            <Link
              href="/login?next=%2Fadmin%2Faudit"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#6D28FF] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#5B21D9]"
            >
              <ShieldCheck className="h-4 w-4" />
              Continue to login
            </Link>
          </div>
        </AdminPanelCard>
      </AdminShell>
    );
  }

  if (!canAccessAdmin) {
    return (
      <AdminShell
        activeSection="audit"
        title="Audit Trail"
        description="Review platform actions, inspect privileged changes, and track who touched what across the system."
      >
        <AdminPanelCard
          title="Restricted access"
          description="This surface is reserved for platform administrators and authorized audit operators."
        >
          <div className="rounded-[26px] border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
            <p className="text-base font-semibold text-slate-950">
              You do not currently have audit access
            </p>
            <p className="mx-auto mt-2 max-w-2xl text-sm leading-7 text-slate-500">
              Ask a platform administrator to grant `iam.audit.read` or a
              platform-wide admin role if you need forensic visibility.
            </p>
          </div>
        </AdminPanelCard>
      </AdminShell>
    );
  }

  return (
    <AdminShell
      activeSection="audit"
      title="Audit Trail"
      description="Investigate platform activity with workspace, event, actor, and severity scoping from one forensic control surface."
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <AuditMetricCard
          label="Visible Logs"
          value={String(metrics.visible)}
          helper={`${meta.total} total records in current query scope`}
        />
        <AuditMetricCard
          label="Critical / High"
          value={String(metrics.criticalHigh)}
          helper="Priority incidents in the current page view"
        />
        <AuditMetricCard
          label="Actor Coverage"
          value={String(metrics.uniqueActors)}
          helper="Distinct actors in the visible stream"
        />
        <AuditMetricCard
          label="Entity Families"
          value={String(metrics.entityFamilies)}
          helper="Entity types represented in this page"
        />
        <AuditMetricCard
          label="Active Filters"
          value={String(metrics.activeFilters)}
          helper={`Page ${meta.page} of ${Math.max(meta.totalPages, 1)}`}
        />
      </div>

      <div className="grid gap-6 2xl:grid-cols-[1.08fr_0.92fr]">
        <AdminPanelCard
          title="Audit Filters"
          description="Investigate globally or narrow to a workspace, event, actor, entity, action family, or severity band."
        >
          <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
            <div className="flex items-center gap-3 rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-3 lg:col-span-2 xl:col-span-4">
              <Search className="h-4.5 w-4.5 text-[#6D28FF]" />
              <input
                value={filters.action}
                onChange={(event) =>
                  setFilters((prev) => ({ ...prev, action: event.target.value }))
                }
                placeholder="Search action contains..."
                className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
              />
            </div>

            <AuditFilterInput
              label="Workspace ID"
              value={filters.workspaceId}
              placeholder="Optional workspace scope"
              onChange={(value) =>
                setFilters((prev) => ({ ...prev, workspaceId: value }))
              }
              listId="audit-workspace-suggestions"
              options={workspaceSuggestions}
            />

            <AuditFilterSelect
              label="Event"
              value={filters.eventId}
              onChange={(value) =>
                setFilters((prev) => ({ ...prev, eventId: value }))
              }
              options={[
                { label: "All events", value: "" },
                ...events.map((event) => ({
                  label: event.title,
                  value: event.id,
                })),
              ]}
            />

            <AuditFilterSelect
              label="Actor"
              value={filters.actorUserId}
              onChange={(value) =>
                setFilters((prev) => ({ ...prev, actorUserId: value }))
              }
              options={[
                { label: "All actors", value: "" },
                ...users.map((actor) => ({
                  label:
                    actor.profile?.displayName ||
                    [actor.profile?.firstName, actor.profile?.lastName]
                      .filter(Boolean)
                      .join(" ")
                      .trim() ||
                    actor.username ||
                    actor.email,
                  value: actor.id,
                })),
              ]}
            />

            <AuditFilterSelect
              label="Severity"
              value={filters.severity}
              onChange={(value) =>
                setFilters((prev) => ({
                  ...prev,
                  severity: value as DraftFilters["severity"],
                }))
              }
              options={[
                { label: "All severities", value: "ALL" },
                ...SEVERITY_OPTIONS.map((severity) => ({
                  label: severity,
                  value: severity,
                })),
              ]}
            />

            <AuditFilterInput
              label="Entity Type"
              value={filters.entityType}
              placeholder="Optional entity type"
              onChange={(value) =>
                setFilters((prev) => ({ ...prev, entityType: value }))
              }
              listId="audit-entity-types"
              options={entityTypeOptions}
            />

            <AuditFilterInput
              label="Entity ID"
              value={filters.entityId}
              placeholder="Optional entity ID"
              onChange={(value) =>
                setFilters((prev) => ({ ...prev, entityId: value }))
              }
            />

            <AuditFilterSelect
              label="Page Size"
              value={String(filters.pageSize)}
              onChange={(value) =>
                setFilters((prev) => ({ ...prev, pageSize: Number(value) }))
              }
              options={[20, 50, 100].map((size) => ({
                label: `${size} rows`,
                value: String(size),
              }))}
            />
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setAppliedFilters(buildAppliedFilters(filters, 1))}
              className="inline-flex items-center gap-2 rounded-full bg-[#6D28FF] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#5B21D9]"
            >
              <Sparkles className="h-4 w-4" />
              Apply filters
            </button>

            <button
              type="button"
              onClick={() => void loadAuditLogs(appliedFilters)}
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-[#6D28FF]/25 hover:text-[#6D28FF] disabled:opacity-50"
            >
              <RefreshCcw className={cx("h-4 w-4", isLoading && "animate-spin")} />
              Refresh
            </button>

            <button
              type="button"
              onClick={() => {
                setFilters(DEFAULT_FILTERS);
                setAppliedFilters(buildAppliedFilters(DEFAULT_FILTERS, 1));
              }}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-[#6D28FF]/25 hover:text-[#6D28FF]"
            >
              <AlertTriangle className="h-4 w-4" />
              Clear filters
            </button>
          </div>
        </AdminPanelCard>

        <AdminPanelCard
          title="Forensic Notes"
          description="Useful context while investigating cross-system behavior."
        >
          <div className="space-y-3">
            <AdminSimpleNotice
              title="Scope behavior"
              text="Platform admins can query globally. Workspace and event filters are still helpful for isolating a single operational thread."
            />
            <AdminSimpleNotice
              title="Entity mapping"
              text="Not every audit entity resolves to a human-readable name yet, so raw IDs remain visible where lookup data is unavailable."
            />
            <AdminSimpleNotice
              title="Structured payloads"
              text="`diff` and `metadata` surfaces are rendered as raw JSON to preserve forensic fidelity during investigation."
            />
          </div>
        </AdminPanelCard>
      </div>

      {(error || usersError || eventsError) ? (
        <div className="rounded-[22px] border border-slate-200 bg-white px-5 py-4 text-sm text-slate-700 shadow-[0_12px_28px_rgba(15,23,42,0.04)]">
          {error || usersError || eventsError}
        </div>
      ) : null}

      <div className="grid gap-6 2xl:grid-cols-[0.92fr_1.08fr]">
        <AdminPanelCard
          title="Audit Stream"
          description="Traverse the live evidence trail and open any record to inspect actor, entity, and structured payloads."
        >
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-4">
            <div>
              <p className="text-sm font-semibold text-slate-950">
                Showing {logs.length} records from {meta.total} scoped matches
              </p>
              <p className="mt-1 text-xs uppercase tracking-[0.16em] text-slate-500">
                Page {meta.page} of {Math.max(meta.totalPages, 1)}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setAppliedFilters((prev) => ({
                    ...prev,
                    page: Math.max((prev.page ?? 1) - 1, 1),
                  }))
                }
                disabled={isLoading || meta.page <= 1}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-[#6D28FF]/25 hover:text-[#6D28FF] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() =>
                  setAppliedFilters((prev) => ({
                    ...prev,
                    page: Math.min(
                      (prev.page ?? 1) + 1,
                      Math.max(meta.totalPages, 1),
                    ),
                  }))
                }
                disabled={isLoading || meta.page >= Math.max(meta.totalPages, 1)}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-[#6D28FF]/25 hover:text-[#6D28FF] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {isLoading && !logs.length ? (
              <AuditEmptyState
                title="Loading audit records"
                text="The system is assembling the current evidence stream."
              />
            ) : null}

            {!isLoading && !logs.length ? (
              <AuditEmptyState
                title="No records in scope"
                text="Adjust filters, widen the scope, or refresh to look for more activity."
              />
            ) : null}

            {logs.map((log) => {
              const selected = log.id === selectedLogId;

              return (
                <button
                  key={log.id}
                  type="button"
                  onClick={() => setSelectedLogId(log.id)}
                  className={cx(
                    "w-full rounded-[26px] border px-5 py-4 text-left transition",
                    selected
                      ? "border-[#6D28FF]/25 bg-[#F8F4FF] shadow-[0_16px_38px_rgba(109,40,255,0.10)]"
                      : "border-slate-200 bg-white hover:border-[#6D28FF]/18 hover:bg-slate-50",
                  )}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-950">
                        {log.summary || log.action}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {actorLabel(log)}
                      </p>
                    </div>

                    <span
                      className={cx(
                        "inline-flex rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em]",
                        severityTone(log.severity),
                      )}
                    >
                      {log.severity || "UNKNOWN"}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
                      {log.entityType}
                    </span>
                    <span>{entityDisplay(log, eventMap)}</span>
                    <span className="text-slate-300">|</span>
                    <span>{formatDateTime(log.createdAt)}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </AdminPanelCard>

        <AdminPanelCard
          title="Record Detail"
          description="Inspect timestamps, actor identity, entity references, and raw audit payloads without leaving the stream."
        >
          {selectedLog ? (
            <div className="space-y-5">
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <AuditSnapshotCard
                  label="Timestamp"
                  value={formatDateTime(selectedLog.createdAt)}
                  helper="Record creation time"
                  icon={<CalendarClock className="h-4.5 w-4.5" />}
                />
                <AuditSnapshotCard
                  label="Actor"
                  value={actorLabel(selectedLog)}
                  helper={selectedLog.actorType || "USER"}
                  icon={<UserRound className="h-4.5 w-4.5" />}
                />
                <AuditSnapshotCard
                  label="Action"
                  value={selectedLog.action}
                  helper={selectedLog.summary || "No summary provided"}
                  icon={<CheckCircle2 className="h-4.5 w-4.5" />}
                />
                <AuditSnapshotCard
                  label="Severity"
                  value={selectedLog.severity || "UNKNOWN"}
                  helper={selectedLog.entityType}
                  icon={<ShieldCheck className="h-4.5 w-4.5" />}
                  tone={severityTone(selectedLog.severity)}
                />
              </div>

              <div className="grid gap-5 xl:grid-cols-[0.88fr_1.12fr]">
                <div className="space-y-5">
                  <AuditDetailCard
                    title="Actor Context"
                    description="Identity data available for the user or system principal that wrote this record."
                  >
                    <AuditDetailRow label="Display" value={actorLabel(selectedLog)} />
                    <AuditDetailRow label="Sub label" value={actorSubLabel(selectedLog)} />
                    <AuditDetailRow
                      label="Actor user ID"
                      value={selectedLog.actorUserId || "No linked user"}
                      mono
                    />
                    <AuditDetailRow
                      label="Actor type"
                      value={selectedLog.actorType || "SYSTEM"}
                    />
                  </AuditDetailCard>

                  <AuditDetailCard
                    title="Entity Surface"
                    description="Operational object touched by this action, with the best human-readable lookup available."
                  >
                    <AuditDetailRow label="Entity type" value={selectedLog.entityType} />
                    <AuditDetailRow
                      label="Resolved label"
                      value={entityDisplay(selectedLog, eventMap)}
                    />
                    <AuditDetailRow
                      label="Entity ID"
                      value={selectedLog.entityId}
                      mono
                    />
                    <AuditDetailRow
                      label="Updated at"
                      value={formatDateTime(selectedLog.updatedAt)}
                    />
                  </AuditDetailCard>
                </div>

                <div className="space-y-5">
                  <AuditJsonCard
                    title="Diff Payload"
                    description="Structured before/after or patch data captured with the audit record."
                    value={selectedLog.diff}
                  />
                  <AuditJsonCard
                    title="Metadata Payload"
                    description="Additional contextual metadata preserved for investigation."
                    value={selectedLog.metadata}
                  />
                </div>
              </div>
            </div>
          ) : (
            <AuditEmptyState
              title="Select a record"
              text="Choose any audit stream item to inspect its actor, entity mapping, and structured payloads."
            />
          )}
        </AdminPanelCard>
      </div>
    </AdminShell>
  );
}

type AuditMetricCardProps = {
  label: string;
  value: string;
  helper: string;
};

function AuditMetricCard({ label, value, helper }: AuditMetricCardProps) {
  return (
    <div className="rounded-[26px] border border-slate-200 bg-white px-5 py-5 shadow-[0_12px_30px_rgba(15,23,42,0.05)]">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
        {label}
      </p>
      <p className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950">
        {value}
      </p>
      <p className="mt-2 text-sm leading-6 text-slate-500">{helper}</p>
    </div>
  );
}

type AuditFilterInputProps = {
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  listId?: string;
  options?: string[];
};

function AuditFilterInput({
  label,
  value,
  placeholder,
  onChange,
  listId,
  options = [],
}: AuditFilterInputProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
        {label}
      </span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        list={listId}
        className="w-full rounded-[18px] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#6D28FF]/35 focus:ring-4 focus:ring-[#6D28FF]/10"
      />
      {listId && options.length ? (
        <datalist id={listId}>
          {options.map((option) => (
            <option key={option} value={option} />
          ))}
        </datalist>
      ) : null}
    </label>
  );
}

type AuditFilterSelectProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ label: string; value: string }>;
};

function AuditFilterSelect({
  label,
  value,
  onChange,
  options,
}: AuditFilterSelectProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
        {label}
      </span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-[18px] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#6D28FF]/35 focus:ring-4 focus:ring-[#6D28FF]/10"
      >
        {options.map((option) => (
          <option key={`${label}-${option.value || "empty"}`} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

type AuditSnapshotCardProps = {
  label: string;
  value: string;
  helper: string;
  icon: ReactNode;
  tone?: string;
};

function AuditSnapshotCard({
  label,
  value,
  helper,
  icon,
  tone,
}: AuditSnapshotCardProps) {
  return (
    <div className="rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
          {label}
        </span>
        <span
          className={cx(
            "inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-white text-[#6D28FF]",
            tone,
          )}
        >
          {icon}
        </span>
      </div>
      <p className="mt-4 text-sm font-semibold text-slate-950">{value}</p>
      <p className="mt-2 text-sm leading-6 text-slate-500">{helper}</p>
    </div>
  );
}

type AuditDetailCardProps = {
  title: string;
  description: string;
  children: ReactNode;
};

function AuditDetailCard({
  title,
  description,
  children,
}: AuditDetailCardProps) {
  return (
    <div className="rounded-[26px] border border-slate-200 bg-slate-50 px-5 py-5">
      <div className="border-b border-slate-200 pb-4">
        <p className="text-sm font-semibold text-slate-950">{title}</p>
        <p className="mt-1 text-sm leading-6 text-slate-500">{description}</p>
      </div>
      <div className="space-y-4 pt-4">{children}</div>
    </div>
  );
}

type AuditDetailRowProps = {
  label: string;
  value: string;
  mono?: boolean;
};

function AuditDetailRow({ label, value, mono = false }: AuditDetailRowProps) {
  return (
    <div className="rounded-[20px] border border-slate-200 bg-white px-4 py-3">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
        {label}
      </p>
      <p
        className={cx(
          "mt-2 break-all text-sm text-slate-900",
          mono && "font-mono text-[13px]",
        )}
      >
        {value}
      </p>
    </div>
  );
}

type AuditJsonCardProps = {
  title: string;
  description: string;
  value: unknown;
};

function AuditJsonCard({ title, description, value }: AuditJsonCardProps) {
  return (
    <div className="rounded-[26px] border border-slate-200 bg-slate-50 px-5 py-5">
      <div className="border-b border-slate-200 pb-4">
        <p className="text-sm font-semibold text-slate-950">{title}</p>
        <p className="mt-1 text-sm leading-6 text-slate-500">{description}</p>
      </div>
      <div className="mt-4 overflow-hidden rounded-[22px] bg-slate-950">
        <pre className="max-h-[320px] overflow-auto px-4 py-4 text-xs leading-6 text-slate-100">
          {jsonText(value)}
        </pre>
      </div>
    </div>
  );
}

type AuditEmptyStateProps = {
  title: string;
  text: string;
};

function AuditEmptyState({ title, text }: AuditEmptyStateProps) {
  return (
    <div className="rounded-[26px] border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#6D28FF] shadow-[0_12px_26px_rgba(109,40,255,0.08)]">
        <Search className="h-5 w-5" />
      </span>
      <p className="mt-4 text-base font-semibold text-slate-950">{title}</p>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-7 text-slate-500">
        {text}
      </p>
    </div>
  );
}
