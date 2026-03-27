"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import {
  AdminDataTable,
  AdminMetricCard,
  AdminPanelCard,
  AdminSimpleNotice,
} from "@/components/admin/admin-ui";
import { useRbac } from "@/hooks/use-rbac";

export function AdminRolesPage() {
  const {
    roles,
    permissions,
    isLoading,
    error,
    loadRoles,
    loadPermissions,
    createRole,
  } = useRbac();

  const [form, setForm] = useState({
    code: "",
    name: "",
    description: "",
    isSystem: false,
  });

  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    void Promise.all([loadRoles(), loadPermissions()]);
  }, [loadPermissions, loadRoles]);

  const metrics = useMemo(() => {
    const totalRoles = roles.length;
    const systemRoles = roles.filter((role) => role.isSystem).length;
    const customRoles = roles.filter((role) => !role.isSystem).length;
    const totalPermissions = permissions.length;

    return {
      totalRoles,
      systemRoles,
      customRoles,
      totalPermissions,
    };
  }, [permissions.length, roles]);

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitError("");

    try {
      await createRole({
        code: form.code.trim(),
        name: form.name.trim(),
        description: form.description.trim() || undefined,
        isSystem: form.isSystem,
      });

      setForm({
        code: "",
        name: "",
        description: "",
        isSystem: false,
      });
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to create role",
      );
    }
  }

  const rows = roles.map((role) => [
    <div key={`role-${role.id}`} className="min-w-[220px]">
      <p className="font-semibold text-slate-950">{role.name}</p>
      <p className="mt-1 text-xs text-slate-500">{role.code}</p>
    </div>,

    <span
      key={`type-${role.id}`}
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
        role.isSystem
          ? "bg-purple-100 text-purple-700"
          : "bg-slate-100 text-slate-700"
      }`}
    >
      {role.isSystem ? "System" : "Custom"}
    </span>,

    <span key={`permissions-${role.id}`}>
      {role.permissions?.length ?? 0}
    </span>,

    <span key={`assignments-${role.id}`}>
      {role.userRoles?.length ?? 0}
    </span>,

    <Link
      key={`open-${role.id}`}
      href={`/admin/roles/${role.id}`}
      className="inline-flex rounded-full border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700"
    >
      Open
    </Link>,
  ]);

  return (
    <AdminShell
      activeSection="roles"
      title="Roles"
      description="Manage platform roles, role definitions, and permission grouping."
    >
      <div className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          <AdminMetricCard label="Total roles" value={String(metrics.totalRoles)} />
          <AdminMetricCard label="System roles" value={String(metrics.systemRoles)} />
          <AdminMetricCard label="Custom roles" value={String(metrics.customRoles)} />
          <AdminMetricCard
            label="Known permissions"
            value={String(metrics.totalPermissions)}
          />
        </div>

        {error ? <AdminSimpleNotice title="Roles error" text={error} /> : null}

        <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <AdminPanelCard
            title="Role directory"
            description="Live role records from the IAM API."
          >
            <AdminDataTable
              columns={["Role", "Type", "Permissions", "Assignments", "Actions"]}
              rows={rows}
              emptyMessage={isLoading ? "Loading roles..." : "No roles found."}
            />
          </AdminPanelCard>

          <AdminPanelCard
            title="Create role"
            description="Create a new role for your platform."
          >
            <form onSubmit={handleCreate} className="space-y-4">
              <input
                value={form.code}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, code: e.target.value }))
                }
                placeholder="Role code"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3"
              />

              <input
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Role name"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3"
              />

              <textarea
                rows={4}
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                placeholder="Role description"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3"
              />

              <label className="flex items-center gap-3 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={form.isSystem}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      isSystem: e.target.checked,
                    }))
                  }
                />
                Mark as system role
              </label>

              {submitError ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {submitError}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full rounded-full bg-[#6D28FF] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
              >
                {isLoading ? "Creating..." : "Create Role"}
              </button>
            </form>
          </AdminPanelCard>
        </div>
      </div>
    </AdminShell>
  );
}