"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  MailPlus,
  RefreshCcw,
  Search,
  Shield,
  UserCheck,
  UserX,
  KeyRound,
  X,
} from "lucide-react";

import { AdminShell } from "@/components/admin/admin-shell";
import { UserStatusBadge } from "@/components/admin/user-status-badge";
import { useUsers } from "@/hooks/use-users";
import { getUserDisplayName } from "@/lib/user-helpers";
import type { UserStatus } from "@/types/user";

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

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

const statusOptions: UserStatus[] = [
  "ACTIVE",
  "INVITED",
  "SUSPENDED",
  "DISABLED",
  "ARCHIVED",
];

export function AdminUsersPage() {
  const {
    users,
    isLoading,
    error,
    loadUsers,
    inviteUser,
    updateUserStatus,
    regenerateInvite,
    revokeSessions,
  } = useUsers();

  const [inviteForm, setInviteForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    username: "",
  });

  const [submitError, setSubmitError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | UserStatus>("ALL");
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const metrics = useMemo(() => {
    const total = users.length;
    const active = users.filter((user) => user.status === "ACTIVE").length;
    const invited = users.filter((user) => user.status === "INVITED").length;
    const suspended = users.filter(
      (user) => user.status === "SUSPENDED" || user.status === "DISABLED",
    ).length;

    return { total, active, invited, suspended };
  }, [users]);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const displayName = getUserDisplayName(user).toLowerCase();
      const email = String(user.email || "").toLowerCase();
      const username = String(user.username || "").toLowerCase();
      const query = search.trim().toLowerCase();

      const matchesSearch =
        !query ||
        displayName.includes(query) ||
        email.includes(query) ||
        username.includes(query);

      const matchesStatus =
        statusFilter === "ALL" ? true : user.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [users, search, statusFilter]);

  async function handleInvite(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitError("");

    try {
      await inviteUser({
        firstName: inviteForm.firstName,
        lastName: inviteForm.lastName,
        email: inviteForm.email,
        username: inviteForm.username || undefined,
      });

      setInviteForm({
        firstName: "",
        lastName: "",
        email: "",
        username: "",
      });

      setIsInviteOpen(false);
      await loadUsers();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to invite user",
      );
    }
  }

  async function handleStatusChange(
    userId: string,
    nextStatus: "ACTIVE" | "SUSPENDED",
  ) {
    setBusyId(userId);
    try {
      await updateUserStatus(userId, { status: nextStatus });
      await loadUsers();
    } finally {
      setBusyId(null);
    }
  }

  async function handleRegenerateInvite(userId: string) {
    setBusyId(userId);
    try {
      await regenerateInvite(userId, {});
      await loadUsers();
    } finally {
      setBusyId(null);
    }
  }

  async function handleRevokeSessions(userId: string) {
    setBusyId(userId);
    try {
      await revokeSessions(userId);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <AdminShell
      activeSection="users"
      title="Users"
      description="View users, invite new users, update account status, and manage sessions."
    >
      <div className="space-y-6">
        <section className="overflow-hidden rounded-[28px] border border-slate-200/80 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.05)]">
          <div className="flex flex-col gap-5 border-b border-slate-200/80 px-5 py-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-600">
                <Shield className="h-3.5 w-3.5" />
                Admin Directory
              </div>

              <h1 className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-slate-950">
                User Administration
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Manage user lifecycle, invitations, account access, and security actions from one structured console.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => void loadUsers()}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <RefreshCcw className="h-4 w-4" />
                Refresh
              </button>

              <button
                type="button"
                onClick={() => setIsInviteOpen(true)}
                className="inline-flex items-center gap-2 rounded-2xl bg-brand-500 px-4 py-3 text-sm font-semibold text-white shadow-brand-sm transition hover:bg-brand-600"
              >
                <MailPlus className="h-4 w-4" />
                Invite User
              </button>
            </div>
          </div>

          <div className="grid gap-4 border-b border-slate-200/80 px-5 py-5 md:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="Total users" value={String(metrics.total)} />
            <MetricCard label="Active users" value={String(metrics.active)} />
            <MetricCard label="Invited users" value={String(metrics.invited)} />
            <MetricCard
              label="Suspended / disabled"
              value={String(metrics.suspended)}
            />
          </div>

          <div className="px-5 py-5">
            {error ? (
              <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            ) : null}

            <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-950">
                  User Directory
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Search, filter, inspect, and manage all platform users.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search users"
                    className="w-full rounded-2xl border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none focus:border-brand-500 sm:w-[260px]"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as "ALL" | UserStatus)
                  }
                  className="rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-brand-500"
                >
                  <option value="ALL">All statuses</option>
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {isLoading ? (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-5 text-sm text-slate-500">
                Loading users...
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-5 text-sm text-slate-500">
                No users found.
              </div>
            ) : (
              <div className="overflow-hidden rounded-[24px] border border-slate-200">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                          User
                        </th>
                        <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                          Account
                        </th>
                        <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                          Status
                        </th>
                        <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                          Roles
                        </th>
                        <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                          Actions
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-200 bg-white">
                      {filteredUsers.map((user) => {
                        const isBusy = busyId === user.id;

                        return (
                          <tr key={user.id} className="hover:bg-slate-50/80">
                            <td className="px-5 py-4">
                              <div className="min-w-[220px]">
                                <p className="font-semibold text-slate-950">
                                  {getUserDisplayName(user)}
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                  {user.username || "No username"}
                                </p>
                              </div>
                            </td>

                            <td className="px-5 py-4">
                              <div className="min-w-[220px]">
                                <p className="text-sm text-slate-800">{user.email}</p>
                                <p className="mt-1 text-xs text-slate-500">
                                  Joined{" "}
                                  {user.createdAt
                                    ? new Date(user.createdAt).toLocaleDateString()
                                    : "-"}
                                </p>
                              </div>
                            </td>

                            <td className="px-5 py-4">
                              <UserStatusBadge status={user.status} />
                            </td>

                            <td className="px-5 py-4">
                              <div className="min-w-[220px]">
                                <p className="text-sm text-slate-700">
                                  {user.userRoles?.length
                                    ? user.userRoles
                                        .map((item) => item.role?.code)
                                        .filter(Boolean)
                                        .join(", ")
                                    : "No roles"}
                                </p>
                              </div>
                            </td>

                            <td className="px-5 py-4">
                              <div className="flex flex-wrap justify-end gap-2">
                                <Link
                                  href={`/admin/users/${user.id}`}
                                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                                >
                                  Open
                                </Link>

                                {user.status !== "ACTIVE" ? (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() =>
                                      void handleStatusChange(user.id, "ACTIVE")
                                    }
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-60"
                                  >
                                    <UserCheck className="h-3.5 w-3.5" />
                                    Activate
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() =>
                                      void handleStatusChange(user.id, "SUSPENDED")
                                    }
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 transition hover:bg-amber-100 disabled:opacity-60"
                                  >
                                    <UserX className="h-3.5 w-3.5" />
                                    Suspend
                                  </button>
                                )}

                                {user.status === "INVITED" ? (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => void handleRegenerateInvite(user.id)}
                                    className="rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 disabled:opacity-60"
                                  >
                                    Regenerate Invite
                                  </button>
                                ) : null}

                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleRevokeSessions(user.id)}
                                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-60"
                                >
                                  <KeyRound className="h-3.5 w-3.5" />
                                  Revoke Sessions
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </section>

        <ModalShell
          open={isInviteOpen}
          onClose={() => setIsInviteOpen(false)}
          title="Invite User"
          subtitle="Create and invite a user from a cleaner modal workflow."
        >
          <form onSubmit={handleInvite} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <input
                value={inviteForm.firstName}
                onChange={(e) =>
                  setInviteForm((prev) => ({
                    ...prev,
                    firstName: e.target.value,
                  }))
                }
                placeholder="First name"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-brand-500"
              />
              <input
                value={inviteForm.lastName}
                onChange={(e) =>
                  setInviteForm((prev) => ({
                    ...prev,
                    lastName: e.target.value,
                  }))
                }
                placeholder="Last name"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-brand-500"
              />
            </div>

            <input
              value={inviteForm.email}
              onChange={(e) =>
                setInviteForm((prev) => ({
                  ...prev,
                  email: e.target.value,
                }))
              }
              placeholder="Email"
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-brand-500"
            />

            <input
              value={inviteForm.username}
              onChange={(e) =>
                setInviteForm((prev) => ({
                  ...prev,
                  username: e.target.value,
                }))
              }
              placeholder="Username (optional)"
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-brand-500"
            />

            {submitError ? (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {submitError}
              </div>
            ) : null}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsInviteOpen(false)}
                className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isLoading}
                className="rounded-2xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white shadow-brand-sm transition hover:bg-brand-600 disabled:opacity-60"
              >
                {isLoading ? "Inviting..." : "Send Invite"}
              </button>
            </div>
          </form>
        </ModalShell>
      </div>
    </AdminShell>
  );
}

function MetricCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[24px] border border-slate-200 bg-slate-50 px-5 py-5">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-slate-950">
        {value}
      </p>
    </div>
  );
}