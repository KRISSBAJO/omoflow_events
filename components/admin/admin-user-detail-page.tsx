"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import {
  BadgeCheck,
  Clock3,
  Globe2,
  KeyRound,
  Languages,
  Mail,
  PencilLine,
  Phone,
  RefreshCcw,
  Shield,
  UserCog,
  X,
} from "lucide-react";

import { AdminShell } from "@/components/admin/admin-shell";
import {
  AdminPanelCard,
  AdminSimpleNotice,
} from "@/components/admin/admin-ui";
import { UserStatusBadge } from "@/components/admin/user-status-badge";
import { useRbac } from "@/hooks/use-rbac";
import { useUsers } from "@/hooks/use-users";
import { getUserDisplayName } from "@/lib/user-helpers";
import type { RoleAssignmentScope, UserStatus } from "@/types/user";

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

const statusOptions: UserStatus[] = [
  "ACTIVE",
  "INVITED",
  "SUSPENDED",
  "DISABLED",
  "ARCHIVED",
];

type ModalShellProps = {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
};

function ModalShell({
  open,
  title,
  subtitle,
  onClose,
  children,
}: ModalShellProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/45 px-4 py-6 backdrop-blur-sm">
      <div className="w-full max-w-2xl overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_30px_100px_rgba(15,23,42,0.18)]">
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <h3 className="text-lg font-semibold tracking-[-0.03em] text-slate-950">
              {title}
            </h3>
            {subtitle ? (
              <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-2xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-6 py-6">{children}</div>
      </div>
    </div>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="mb-2 block text-sm font-medium text-slate-700">
      {children}
    </label>
  );
}

function SummaryTile({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[24px] border border-slate-200 bg-slate-50 px-5 py-5">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-slate-700 shadow-[0_8px_20px_rgba(15,23,42,0.06)]">
          {icon}
        </span>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
            {label}
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-950">{value || "-"}</p>
        </div>
      </div>
    </div>
  );
}

function ActionCard({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action: React.ReactNode;
}) {
  return (
    <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-[0_12px_32px_rgba(15,23,42,0.04)]">
      <div className="flex items-start justify-between gap-4">
        <div className="flex gap-4">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
            {icon}
          </span>
          <div>
            <h3 className="text-base font-semibold text-slate-950">{title}</h3>
            <p className="mt-1 text-sm leading-6 text-slate-500">{description}</p>
          </div>
        </div>
        {action}
      </div>
    </div>
  );
}

export function AdminUserDetailPage() {
  const params = useParams<{ id: string }>();
  const userId = params.id;

  const {
    user,
    isLoading,
    error,
    loadUser,
    updateUser,
    updateUserStatus,
    changeUserPassword,
    assignSystemRole,
    revokeSessions,
  } = useUsers();

  const { roles, loadRoles } = useRbac();

  const [profileForm, setProfileForm] = useState({
    firstName: "",
    lastName: "",
    displayName: "",
    phoneNumber: "",
    countryCode: "",
    timezone: "",
    locale: "",
  });
  const [password, setPassword] = useState("");
  const [roleForm, setRoleForm] = useState<{
    roleId: string;
    scopeType?: RoleAssignmentScope;
    scopeId?: string;
  }>({
    roleId: "",
    scopeType: "GLOBAL",
    scopeId: "",
  });
  const [pageError, setPageError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [actionBusy, setActionBusy] = useState<string | null>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isPasswordOpen, setIsPasswordOpen] = useState(false);
  const [isRolesOpen, setIsRolesOpen] = useState(false);

  useEffect(() => {
    void loadUser(userId);
  }, [loadUser, userId]);

  useEffect(() => {
    if (!user) return;

    setProfileForm({
      firstName: user.profile?.firstName || "",
      lastName: user.profile?.lastName || "",
      displayName: user.profile?.displayName || "",
      phoneNumber: user.phoneNumber || "",
      countryCode: user.profile?.countryCode || "",
      timezone: user.profile?.timezone || "",
      locale: user.profile?.locale || "",
    });
  }, [user]);

  useEffect(() => {
    void loadRoles();
  }, [loadRoles]);

  const roleAssignments = user?.userRoles ?? [];
  const roleList = useMemo(() => {
    return roleAssignments.map((item) => item.role?.code).filter(Boolean) as string[];
  }, [roleAssignments]);

  async function handleProfileSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPageError("");
    setSuccessMessage("");

    try {
      await updateUser(userId, {
        firstName: profileForm.firstName || undefined,
        lastName: profileForm.lastName || undefined,
        displayName: profileForm.displayName || undefined,
        phoneNumber: profileForm.phoneNumber || undefined,
        countryCode: profileForm.countryCode || undefined,
        timezone: profileForm.timezone || undefined,
        locale: profileForm.locale || undefined,
      });
      await loadUser(userId);
      setIsProfileOpen(false);
      setSuccessMessage("User profile updated.");
    } catch (err) {
      setPageError(
        err instanceof Error ? err.message : "Failed to update user",
      );
    }
  }

  async function handlePasswordSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPageError("");
    setSuccessMessage("");

    try {
      await changeUserPassword(userId, { newPassword: password });
      setPassword("");
      setIsPasswordOpen(false);
      setSuccessMessage("Password updated successfully.");
    } catch (err) {
      setPageError(
        err instanceof Error ? err.message : "Failed to change password",
      );
    }
  }

  async function handleAssignRole(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPageError("");
    setSuccessMessage("");

    try {
      const selectedRole = roles.find((item) => item.id === roleForm.roleId);

      if (!selectedRole) {
        throw new Error("Please select a role.");
      }

      await assignSystemRole(userId, {
        roleCode: selectedRole.code,
        scopeType: roleForm.scopeType,
        scopeId: roleForm.scopeId || undefined,
      });

      setRoleForm({
        roleId: "",
        scopeType: "GLOBAL",
        scopeId: "",
      });
      setIsRolesOpen(false);
      setSuccessMessage("Role assigned successfully.");
    } catch (err) {
      setPageError(
        err instanceof Error ? err.message : "Failed to assign role",
      );
    }
  }

  async function handleStatusUpdate(status: UserStatus) {
    setActionBusy(status);
    setPageError("");
    setSuccessMessage("");

    try {
      await updateUserStatus(userId, { status });
      await loadUser(userId);
      setSuccessMessage(`User status updated to ${status}.`);
    } catch (err) {
      setPageError(
        err instanceof Error ? err.message : "Failed to update user status",
      );
    } finally {
      setActionBusy(null);
    }
  }

  async function handleRevokeSessions() {
    setActionBusy("REVOKE");
    setPageError("");
    setSuccessMessage("");

    try {
      await revokeSessions(userId);
      setSuccessMessage("All active sessions were revoked.");
    } catch (err) {
      setPageError(
        err instanceof Error ? err.message : "Failed to revoke sessions",
      );
    } finally {
      setActionBusy(null);
    }
  }

  const displayName = user ? getUserDisplayName(user) : "User";
  const email = user?.email || "Loading user";
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <AdminShell
      activeSection="users"
      title="User Details"
      description="Review identity, status, access, and sensitive account actions from one clean control surface."
    >
      <div className="space-y-6">
        {error || pageError ? (
          <AdminSimpleNotice title="User error" text={pageError || error} />
        ) : null}

        {successMessage ? (
          <AdminSimpleNotice title="Updated" text={successMessage} />
        ) : null}

        <section className="overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-[0_18px_50px_rgba(15,23,42,0.05)]">
          <div className="border-b border-slate-200 bg-[linear-gradient(135deg,#ffffff_0%,#f8f7ff_55%,#eef2ff_100%)] px-6 py-6">
            <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-[72px] w-[72px] items-center justify-center rounded-[26px] bg-[#EEE8FF] text-xl font-semibold text-[#6D28FF]">
                  {initials || "U"}
                </div>

                <div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/85 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-600">
                    <Shield className="h-3.5 w-3.5" />
                    Account Overview
                  </div>

                  <h1 className="mt-3 text-3xl font-semibold tracking-[-0.05em] text-slate-950">
                    {displayName}
                  </h1>

                  <p className="mt-2 text-sm text-slate-500">{email}</p>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {user ? <UserStatusBadge status={user.status} /> : null}
                    <span className="inline-flex rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600">
                      User ID: {userId}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void loadUser(userId)}
                  disabled={isLoading}
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                >
                  <RefreshCcw className="h-4 w-4" />
                  Refresh
                </button>

                <button
                  type="button"
                  onClick={() => setIsProfileOpen(true)}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#6D28FF] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#5b21d8]"
                >
                  <PencilLine className="h-4 w-4" />
                  Edit Profile
                </button>
              </div>
            </div>
          </div>

          <div className="grid gap-4 px-6 py-6 md:grid-cols-2 xl:grid-cols-4">
            <SummaryTile
              icon={<Mail className="h-4 w-4" />}
              label="Email"
              value={user?.email || "-"}
            />
            <SummaryTile
              icon={<Phone className="h-4 w-4" />}
              label="Phone"
              value={user?.phoneNumber || "-"}
            />
            <SummaryTile
              icon={<Globe2 className="h-4 w-4" />}
              label="Country"
              value={user?.profile?.countryCode || "-"}
            />
            <SummaryTile
              icon={<BadgeCheck className="h-4 w-4" />}
              label="System Roles"
              value={roleList.length ? String(roleList.length) : "0"}
            />
          </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <AdminPanelCard
            title="Account Details"
            description="Core profile identity and regional settings at a glance."
          >
            <div className="grid gap-4 md:grid-cols-2">
              <SummaryTile
                icon={<Mail className="h-4 w-4" />}
                label="Display name"
                value={displayName}
              />
              <SummaryTile
                icon={<Phone className="h-4 w-4" />}
                label="Phone number"
                value={user?.phoneNumber || "-"}
              />
              <SummaryTile
                icon={<Clock3 className="h-4 w-4" />}
                label="Timezone"
                value={user?.profile?.timezone || "-"}
              />
              <SummaryTile
                icon={<Languages className="h-4 w-4" />}
                label="Locale"
                value={user?.profile?.locale || "-"}
              />
            </div>
          </AdminPanelCard>

          <AdminPanelCard
            title="Status Controls"
            description="Change the user lifecycle state without leaving this record."
          >
            <div className="flex flex-wrap gap-2">
              {statusOptions.map((status) => {
                const active = user?.status === status;

                return (
                  <button
                    key={status}
                    type="button"
                    disabled={isLoading || active || actionBusy === status}
                    onClick={() => void handleStatusUpdate(status)}
                    className={cx(
                      "rounded-2xl border px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50",
                      active
                        ? "border-[#d9ccff] bg-[#f4eeff] text-[#5b21d8]"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
                    )}
                  >
                    Set {status}
                  </button>
                );
              })}
            </div>
          </AdminPanelCard>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <AdminPanelCard
            title="Assigned Roles"
            description="Review current role coverage and add scoped access from a focused workflow."
          >
            <div className="space-y-3">
              {roleAssignments.length ? (
                roleAssignments.map((assignment, index) => {
                  const roleCode = assignment.role?.code || "Role";
                  const roleName = assignment.role?.name || "Unnamed role";
                  const scopeType = assignment.scopeType || "GLOBAL";
                  const scopeId = assignment.scopeId || "All records";

                  return (
                    <div
                      key={`${roleCode}-${scopeType}-${scopeId}-${index}`}
                      className="flex flex-col gap-3 rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-slate-700">
                          {roleCode}
                        </span>
                        <span className="inline-flex rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-500">
                          Scope: {scopeType}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-950">{roleName}</p>
                        <p className="mt-1 text-sm text-slate-500">
                          Scope target: {scopeId}
                        </p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="rounded-[22px] border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
                  No system roles assigned yet.
                </div>
              )}
            </div>

            <div className="mt-6">
              <button
                type="button"
                onClick={() => setIsRolesOpen(true)}
                className="inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                <UserCog className="h-4 w-4" />
                Assign Role
              </button>
            </div>
          </AdminPanelCard>

          <div className="space-y-6">
            <ActionCard
              icon={<KeyRound className="h-4.5 w-4.5" />}
              title="Password reset"
              description="Move password changes into a separate modal to keep this page cleaner and reduce accidental edits."
              action={
                <button
                  type="button"
                  onClick={() => setIsPasswordOpen(true)}
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Open
                </button>
              }
            />

            <ActionCard
              icon={<Shield className="h-4.5 w-4.5" />}
              title="Session security"
              description="Immediately sign the user out across active devices when access should be reset."
              action={
                <button
                  type="button"
                  onClick={() => void handleRevokeSessions()}
                  disabled={isLoading || actionBusy === "REVOKE"}
                  className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-60"
                >
                  {actionBusy === "REVOKE" ? "Revoking..." : "Revoke"}
                </button>
              }
            />
          </div>
        </div>

        <ModalShell
          open={isProfileOpen}
          onClose={() => setIsProfileOpen(false)}
          title="Edit User Profile"
          subtitle="Update identity and localization details in a focused workflow."
        >
          <form onSubmit={handleProfileSubmit} className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <FieldLabel>First name</FieldLabel>
                <input
                  value={profileForm.firstName}
                  onChange={(e) =>
                    setProfileForm((prev) => ({
                      ...prev,
                      firstName: e.target.value,
                    }))
                  }
                  placeholder="First name"
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-[#6D28FF]"
                />
              </div>

              <div>
                <FieldLabel>Last name</FieldLabel>
                <input
                  value={profileForm.lastName}
                  onChange={(e) =>
                    setProfileForm((prev) => ({
                      ...prev,
                      lastName: e.target.value,
                    }))
                  }
                  placeholder="Last name"
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-[#6D28FF]"
                />
              </div>
            </div>

            <div>
              <FieldLabel>Display name</FieldLabel>
              <input
                value={profileForm.displayName}
                onChange={(e) =>
                  setProfileForm((prev) => ({
                    ...prev,
                    displayName: e.target.value,
                  }))
                }
                placeholder="Display name"
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-[#6D28FF]"
              />
            </div>

            <div>
              <FieldLabel>Phone number</FieldLabel>
              <input
                value={profileForm.phoneNumber}
                onChange={(e) =>
                  setProfileForm((prev) => ({
                    ...prev,
                    phoneNumber: e.target.value,
                  }))
                }
                placeholder="Phone number"
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-[#6D28FF]"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <FieldLabel>Country code</FieldLabel>
                <input
                  value={profileForm.countryCode}
                  onChange={(e) =>
                    setProfileForm((prev) => ({
                      ...prev,
                      countryCode: e.target.value,
                    }))
                  }
                  placeholder="Country code"
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-[#6D28FF]"
                />
              </div>

              <div>
                <FieldLabel>Timezone</FieldLabel>
                <input
                  value={profileForm.timezone}
                  onChange={(e) =>
                    setProfileForm((prev) => ({
                      ...prev,
                      timezone: e.target.value,
                    }))
                  }
                  placeholder="Timezone"
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-[#6D28FF]"
                />
              </div>

              <div>
                <FieldLabel>Locale</FieldLabel>
                <input
                  value={profileForm.locale}
                  onChange={(e) =>
                    setProfileForm((prev) => ({
                      ...prev,
                      locale: e.target.value,
                    }))
                  }
                  placeholder="Locale"
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-[#6D28FF]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsProfileOpen(false)}
                className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isLoading}
                className="rounded-2xl bg-[#6D28FF] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#5b21d8] disabled:opacity-60"
              >
                {isLoading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </ModalShell>

        <ModalShell
          open={isPasswordOpen}
          onClose={() => setIsPasswordOpen(false)}
          title="Reset User Password"
          subtitle="Perform this sensitive action from a dedicated security modal."
        >
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <FieldLabel>New password</FieldLabel>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter new password"
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-[#6D28FF]"
              />
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              This replaces the user&apos;s current password immediately.
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsPasswordOpen(false)}
                className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isLoading || !password}
                className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
              >
                {isLoading ? "Updating..." : "Set New Password"}
              </button>
            </div>
          </form>
        </ModalShell>

        <ModalShell
          open={isRolesOpen}
          onClose={() => setIsRolesOpen(false)}
          title="Assign System Role"
          subtitle="Add global or scoped access without crowding the detail page."
        >
          <form onSubmit={handleAssignRole} className="space-y-4">
            <div>
              <FieldLabel>Role</FieldLabel>
              <select
                value={roleForm.roleId}
                onChange={(e) =>
                  setRoleForm((prev) => ({
                    ...prev,
                    roleId: e.target.value,
                  }))
                }
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-[#6D28FF]"
              >
                <option value="">Select role</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.code} - {role.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <FieldLabel>Scope type</FieldLabel>
                <input
                  value={roleForm.scopeType || ""}
                  onChange={(e) =>
                    setRoleForm((prev) => ({
                      ...prev,
                      scopeType: (e.target.value || undefined) as
                        | RoleAssignmentScope
                        | undefined,
                    }))
                  }
                  placeholder="GLOBAL"
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-[#6D28FF]"
                />
              </div>

              <div>
                <FieldLabel>Scope ID</FieldLabel>
                <input
                  value={roleForm.scopeId || ""}
                  onChange={(e) =>
                    setRoleForm((prev) => ({
                      ...prev,
                      scopeId: e.target.value,
                    }))
                  }
                  placeholder="Optional scope id"
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-[#6D28FF]"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
              Use <span className="font-semibold">GLOBAL</span> for platform-wide access, or provide a specific scope type and scope ID for limited assignments.
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsRolesOpen(false)}
                className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isLoading || !roleForm.roleId}
                className="rounded-2xl bg-[#6D28FF] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#5b21d8] disabled:opacity-60"
              >
                {isLoading ? "Assigning..." : "Assign Role"}
              </button>
            </div>
          </form>
        </ModalShell>
      </div>
    </AdminShell>
  );
}
