"use client";

import { useEffect, useMemo, useState } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import {
  AdminDataTable,
  AdminMetricCard,
  AdminPanelCard,
  AdminSimpleNotice,
} from "@/components/admin/admin-ui";
import { useRbac } from "@/hooks/use-rbac";

export function AdminPermissionsPage() {
  const {
    permissions,
    roles,
    isLoading,
    error,
    loadPermissions,
    loadRoles,
    syncSystemPermissions,
  } = useRbac();

  const [syncMessage, setSyncMessage] = useState("");

  useEffect(() => {
    void Promise.all([loadPermissions(), loadRoles()]);
  }, [loadPermissions, loadRoles]);

  const metrics = useMemo(() => {
    const totalPermissions = permissions.length;
    const totalRoles = roles.length;

    const assignedPermissionIds = new Set(
      roles.flatMap((role) =>
        role.permissions
          ?.map((item) => item.permission?.id)
          .filter(Boolean) ?? [],
      ),
    );

    const assigned = assignedPermissionIds.size;
    const unassigned = totalPermissions - assigned;

    return {
      totalPermissions,
      totalRoles,
      assigned,
      unassigned,
    };
  }, [permissions, roles]);

  async function handleSync() {
    setSyncMessage("");

    try {
      const result = await syncSystemPermissions();
      setSyncMessage(
        `Synced ${result.syncedPermissions} permissions, ${result.syncedRoles} roles, and ${result.syncedRolePermissionLinks} role-permission links.`,
      );
    } catch {
      // hook handles error
    }
  }

  const rows = permissions.map((permission) => {
    const assignedRoles = roles
      .filter((role) =>
        role.permissions?.some((item) => item.permission?.id === permission.id),
      )
      .map((role) => role.code);

    return [
      <div key={`code-${permission.id}`} className="min-w-[260px]">
        <p className="font-medium text-slate-950">{permission.code}</p>
      </div>,

      <span key={`name-${permission.id}`}>
        {permission.name || permission.code}
      </span>,

      <div key={`roles-${permission.id}`} className="min-w-[220px]">
        {assignedRoles.length ? (
          <div className="flex flex-wrap gap-2">
            {assignedRoles.map((roleCode) => (
              <span
                key={roleCode}
                className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700"
              >
                {roleCode}
              </span>
            ))}
          </div>
        ) : (
          <span className="text-sm text-slate-500">Unassigned</span>
        )}
      </div>,
    ];
  });

  return (
    <AdminShell
      activeSection="permissions"
      title="Permissions"
      description="Inspect system permissions and sync newly added permission constants into the database."
    >
      <div className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          <AdminMetricCard
            label="Total permissions"
            value={String(metrics.totalPermissions)}
          />
          <AdminMetricCard label="Roles" value={String(metrics.totalRoles)} />
          <AdminMetricCard
            label="Assigned permissions"
            value={String(metrics.assigned)}
          />
          <AdminMetricCard
            label="Unassigned permissions"
            value={String(metrics.unassigned)}
          />
        </div>

        {error ? (
          <AdminSimpleNotice title="Permissions error" text={error} />
        ) : null}

        {syncMessage ? (
          <AdminSimpleNotice title="Sync result" text={syncMessage} />
        ) : null}

        <AdminPanelCard
          title="System sync"
          description="When you add new permission constants or update default role mappings in code, sync them into the database here."
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-2xl text-sm leading-6 text-slate-500">
              This replaces repeated reseeding for permission additions. It safely upserts
              missing permissions, system roles, and default role-permission mappings.
            </p>

            <button
              type="button"
              disabled={isLoading}
              onClick={() => void handleSync()}
              className="rounded-full bg-[#6D28FF] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
            >
              {isLoading ? "Syncing..." : "Sync System Permissions"}
            </button>
          </div>
        </AdminPanelCard>

        <AdminPanelCard
          title="Permission registry"
          description="Live permission records and role assignment visibility."
        >
          <AdminDataTable
            columns={["Code", "Name", "Assigned Roles"]}
            rows={rows}
            emptyMessage={
              isLoading ? "Loading permissions..." : "No permissions found."
            }
          />
        </AdminPanelCard>
      </div>
    </AdminShell>
  );
}