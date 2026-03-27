"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import {
  AdminPanelCard,
  AdminSimpleNotice,
} from "@/components/admin/admin-ui";
import { useRbac } from "@/hooks/use-rbac";

export function AdminRoleDetailPage() {
  const params = useParams<{ id: string }>();
  const roleId = params.id;

  const {
    role,
    permissions,
    isLoading,
    error,
    loadRole,
    loadPermissions,
    updateRole,
    addPermissionToRole,
    removePermissionFromRole,
  } = useRbac();

  const [form, setForm] = useState({
    name: "",
    description: "",
  });

  const [selectedPermissionId, setSelectedPermissionId] = useState("");
  const [pageError, setPageError] = useState("");

  useEffect(() => {
    void Promise.all([loadRole(roleId), loadPermissions()]);
  }, [loadPermissions, loadRole, roleId]);

  useEffect(() => {
    if (!role) return;
    setForm({
      name: role.name ?? "",
      description: role.description ?? "",
    });
  }, [role]);

  const assignedPermissionIds = useMemo(() => {
    return new Set(
      role?.permissions
        ?.map((item) => item.permission?.id)
        .filter(Boolean) as string[] | undefined,
    );
  }, [role?.permissions]);

  const availablePermissions = useMemo(() => {
    return permissions.filter((permission) => !assignedPermissionIds.has(permission.id));
  }, [assignedPermissionIds, permissions]);

  async function handleUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPageError("");

    try {
      await updateRole(roleId, {
        name: form.name || undefined,
        description: form.description || undefined,
      });
    } catch (err) {
      setPageError(
        err instanceof Error ? err.message : "Failed to update role",
      );
    }
  }

  async function handleAddPermission(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedPermissionId) return;

    setPageError("");

    try {
      await addPermissionToRole(roleId, {
        permissionId: selectedPermissionId,
      });
      setSelectedPermissionId("");
    } catch (err) {
      setPageError(
        err instanceof Error ? err.message : "Failed to add permission",
      );
    }
  }

  return (
    <AdminShell
      activeSection="roles"
      title="Role Details"
      description="Inspect a role, update it, and manage attached permissions."
    >
      <div className="space-y-6">
        {error || pageError ? (
          <AdminSimpleNotice title="Role error" text={pageError || error} />
        ) : null}

        <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <AdminPanelCard
            title={role?.name || "Role"}
            description={role?.code || "Loading role"}
          >
            <form onSubmit={handleUpdate} className="space-y-4">
              <input
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    name: e.target.value,
                  }))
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

              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                <p>
                  Type:{" "}
                  <span className="font-semibold">
                    {role?.isSystem ? "System role" : "Custom role"}
                  </span>
                </p>
                <p className="mt-1">
                  Assignments:{" "}
                  <span className="font-semibold">
                    {role?.userRoles?.length ?? 0}
                  </span>
                </p>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full rounded-full bg-[#6D28FF] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
              >
                {isLoading ? "Saving..." : "Save Role"}
              </button>
            </form>
          </AdminPanelCard>

          <AdminPanelCard
            title="Permissions"
            description="Attach or remove permissions from this role."
          >
            <form onSubmit={handleAddPermission} className="grid gap-4 md:grid-cols-[1fr_auto]">
              <select
                value={selectedPermissionId}
                onChange={(e) => setSelectedPermissionId(e.target.value)}
                className="w-full rounded-2xl border border-slate-300 px-4 py-3"
              >
                <option value="">Select a permission</option>
                {availablePermissions.map((permission) => (
                  <option key={permission.id} value={permission.id}>
                    {permission.code}
                  </option>
                ))}
              </select>

              <button
                type="submit"
                disabled={isLoading || !selectedPermissionId}
                className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
              >
                Add Permission
              </button>
            </form>

            <div className="mt-6 space-y-3">
              {role?.permissions?.length ? (
                role.permissions.map((item) => {
                  const permission = item.permission;
                  if (!permission) return null;

                  return (
                    <div
                      key={permission.id}
                      className="flex flex-col gap-3 rounded-2xl border border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="font-medium text-slate-950">
                          {permission.code}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {permission.name || permission.code}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={() =>
                          void removePermissionFromRole(roleId, permission.id)
                        }
                        className="rounded-full border border-red-300 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 disabled:opacity-60"
                      >
                        Remove
                      </button>
                    </div>
                  );
                })
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-5 text-sm text-slate-500">
                  No permissions assigned to this role yet.
                </div>
              )}
            </div>
          </AdminPanelCard>
        </div>
      </div>
    </AdminShell>
  );
}