"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import {
  MailPlus,
  Settings2,
  Shield,
  Trash2,
  UserCheck,
  UserX,
  X,
} from "lucide-react";

import { WorkspaceRoleBadge } from "@/components/workspace/workspace-role-badge";
import { useWorkspaceAccess } from "@/hooks/use-workspace-access";
import { useWorkspaces } from "@/hooks/use-workspaces";
import type { WorkspaceRoleCode } from "@/types/workspace";
import { AccountDashboardShell } from "@/components/account/account-dashboard-shell";

const roleOptions: WorkspaceRoleCode[] = [
  "ADMIN",
  "EVENT_MANAGER",
  "TICKETING_MANAGER",
  "FINANCE_VIEWER",
  "SUPPORT",
  "READ_ONLY_ANALYST",
];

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

export default function WorkspaceDetailPage() {
  const params = useParams<{ id: string }>();
  const workspaceId = params.id;

  const {
    workspace,
    members,
    isLoading,
    isMembersLoading,
    error,
    loadOne,
    loadMembers,
    updateWorkspace,
    inviteMember,
    updateMember,
    suspendMember,
    activateMember,
    removeMember,
  } = useWorkspaces();

  const { canEditWorkspace, canManageMembers, canInviteMembers } =
    useWorkspaceAccess(members);

  const [workspaceForm, setWorkspaceForm] = useState({
    name: "",
    slug: "",
    description: "",
  });

  const [inviteForm, setInviteForm] = useState({
    email: "",
    role: "EVENT_MANAGER" as WorkspaceRoleCode,
    note: "",
  });

  const [pageError, setPageError] = useState("");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      if (!workspaceId) return;

      try {
        const ws = await loadOne(workspaceId);
        setWorkspaceForm({
          name: ws.name ?? "",
          slug: ws.slug ?? "",
          description: ws.description ?? "",
        });

        await loadMembers(workspaceId);
      } catch {
        //
      }
    }

    void load();
  }, [loadMembers, loadOne, workspaceId]);

  const activeMembers = useMemo(
    () => members.filter((member) => member.status !== "SUSPENDED"),
    [members],
  );

  const suspendedMembers = useMemo(
    () => members.filter((member) => member.status === "SUSPENDED"),
    [members],
  );

  async function handleWorkspaceUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPageError("");

    try {
      await updateWorkspace(workspaceId, {
        name: workspaceForm.name,
        slug: workspaceForm.slug || undefined,
        description: workspaceForm.description || undefined,
      });

      setIsSettingsOpen(false);
    } catch (err) {
      setPageError(
        err instanceof Error ? err.message : "Failed to update workspace",
      );
    }
  }

  async function handleInvite(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPageError("");

    try {
      await inviteMember(workspaceId, {
        email: inviteForm.email,
        role: inviteForm.role,
        note: inviteForm.note || undefined,
      });

      setInviteForm({
        email: "",
        role: "EVENT_MANAGER",
        note: "",
      });

      await loadMembers(workspaceId);
      setIsInviteOpen(false);
    } catch (err) {
      setPageError(
        err instanceof Error ? err.message : "Failed to invite member",
      );
    }
  }

  async function handleMemberRoleChange(
    memberId: string,
    role: WorkspaceRoleCode,
  ) {
    setActionLoadingId(memberId);
    try {
      await updateMember(workspaceId, memberId, { role });
      await loadMembers(workspaceId);
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleSuspend(memberId: string) {
    setActionLoadingId(memberId);
    try {
      await suspendMember(workspaceId, memberId);
      await loadMembers(workspaceId);
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleActivate(memberId: string) {
    setActionLoadingId(memberId);
    try {
      await activateMember(workspaceId, memberId);
      await loadMembers(workspaceId);
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleRemove(memberId: string) {
    if (!window.confirm("Remove this member from the workspace?")) return;

    setActionLoadingId(memberId);
    try {
      await removeMember(workspaceId, memberId);
      await loadMembers(workspaceId);
    } finally {
      setActionLoadingId(null);
    }
  }

  return (
    <AccountDashboardShell activeSection="workspace">
      <div className="space-y-6">
        {error || pageError ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {pageError || error}
          </div>
        ) : null}

        <section className="overflow-hidden rounded-[28px] border border-slate-200/80 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.05)]">
          <div className="flex flex-col gap-5 border-b border-slate-200/80 px-5 py-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-600">
                <Shield className="h-3.5 w-3.5" />
                Workspace
              </div>

              <h1 className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-slate-950">
                {workspace?.name ?? "Workspace"}
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Manage your team access, roles, and workspace membership from one clean table.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
                <span className="font-semibold text-slate-950">
                  {activeMembers.length}
                </span>{" "}
                <span className="text-slate-500">active</span>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
                <span className="font-semibold text-slate-950">
                  {suspendedMembers.length}
                </span>{" "}
                <span className="text-slate-500">suspended</span>
              </div>

              {canEditWorkspace ? (
                <button
                  type="button"
                  onClick={() => setIsSettingsOpen(true)}
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  <Settings2 className="h-4 w-4" />
                  Workspace Settings
                </button>
              ) : null}

              {canInviteMembers ? (
                <button
                  type="button"
                  onClick={() => setIsInviteOpen(true)}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#6d28ff] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#5b21d9]"
                >
                  <MailPlus className="h-4 w-4" />
                  Invite Member
                </button>
              ) : null}
            </div>
          </div>

          <div className="px-5 py-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-950">
                  Team Members
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Role management and access control in one place.
                </p>
              </div>
            </div>

            {isMembersLoading ? (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-5 text-sm text-slate-500">
                Loading members...
              </div>
            ) : members.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-5 text-sm text-slate-500">
                No members found yet.
              </div>
            ) : (
              <div className="overflow-hidden rounded-[24px] border border-slate-200">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                          Member
                        </th>
                        <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                          Role
                        </th>
                        <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                          Status
                        </th>
                        <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                          Actions
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-200 bg-white">
                      {members.map((member) => {
                        const displayName =
                          member.user?.profile?.displayName ||
                          [
                            member.user?.profile?.firstName,
                            member.user?.profile?.lastName,
                          ]
                            .filter(Boolean)
                            .join(" ") ||
                          member.user?.username ||
                          member.user?.email ||
                          "Workspace Member";

                        const isBusy = actionLoadingId === member.id;

                        return (
                          <tr key={member.id} className="hover:bg-slate-50/80">
                            <td className="px-5 py-4">
                              <div>
                                <p className="font-medium text-slate-950">
                                  {displayName}
                                </p>
                                <p className="mt-1 text-sm text-slate-500">
                                  {member.user?.email || member.userId}
                                </p>
                              </div>
                            </td>

                            <td className="px-5 py-4">
                              {canManageMembers ? (
                                <select
                                  disabled={isBusy}
                                  value={member.role}
                                  onChange={(e) =>
                                    void handleMemberRoleChange(
                                      member.id,
                                      e.target.value as WorkspaceRoleCode,
                                    )
                                  }
                                  className="rounded-2xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#6d28ff] disabled:bg-slate-100"
                                >
                                  {roleOptions.map((role) => (
                                    <option key={role} value={role}>
                                      {role}
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <WorkspaceRoleBadge role={member.role} />
                              )}
                            </td>

                            <td className="px-5 py-4">
                              <span
                                className={cx(
                                  "inline-flex rounded-full px-3 py-1 text-xs font-semibold",
                                  member.status === "SUSPENDED"
                                    ? "bg-amber-50 text-amber-700"
                                    : "bg-emerald-50 text-emerald-700",
                                )}
                              >
                                {member.status ?? "ACTIVE"}
                              </span>
                            </td>

                            <td className="px-5 py-4">
                              {canManageMembers ? (
                                <div className="flex justify-end gap-2">
                                  {member.status === "SUSPENDED" ? (
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => void handleActivate(member.id)}
                                      className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-60"
                                    >
                                      <UserCheck className="h-4 w-4" />
                                      Activate
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => void handleSuspend(member.id)}
                                      className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-700 transition hover:bg-amber-100 disabled:opacity-60"
                                    >
                                      <UserX className="h-4 w-4" />
                                      Suspend
                                    </button>
                                  )}

                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => void handleRemove(member.id)}
                                    className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-100 disabled:opacity-60"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                    Remove
                                  </button>
                                </div>
                              ) : null}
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
          open={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          title="Workspace Settings"
          subtitle="Update workspace details without crowding the main page."
        >
          <form onSubmit={handleWorkspaceUpdate} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Name
              </label>
              <input
                disabled={!canEditWorkspace || isLoading}
                value={workspaceForm.name}
                onChange={(e) =>
                  setWorkspaceForm((prev) => ({
                    ...prev,
                    name: e.target.value,
                  }))
                }
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-[#6d28ff] disabled:bg-slate-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Slug
              </label>
              <input
                disabled={!canEditWorkspace || isLoading}
                value={workspaceForm.slug}
                onChange={(e) =>
                  setWorkspaceForm((prev) => ({
                    ...prev,
                    slug: e.target.value,
                  }))
                }
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-[#6d28ff] disabled:bg-slate-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Description
              </label>
              <textarea
                disabled={!canEditWorkspace || isLoading}
                rows={4}
                value={workspaceForm.description}
                onChange={(e) =>
                  setWorkspaceForm((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-[#6d28ff] disabled:bg-slate-100"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsSettingsOpen(false)}
                className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={!canEditWorkspace || isLoading}
                className="rounded-2xl bg-[#6d28ff] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#5b21d9] disabled:opacity-60"
              >
                {isLoading ? "Saving..." : "Save Workspace"}
              </button>
            </div>
          </form>
        </ModalShell>

        <ModalShell
          open={isInviteOpen}
          onClose={() => setIsInviteOpen(false)}
          title="Invite Team Member"
          subtitle="Send a role-based invitation from a focused modal flow."
        >
          <form onSubmit={handleInvite} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Email
              </label>
              <input
                disabled={!canInviteMembers || isLoading}
                value={inviteForm.email}
                onChange={(e) =>
                  setInviteForm((prev) => ({
                    ...prev,
                    email: e.target.value,
                  }))
                }
                placeholder="member@example.com"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-[#6d28ff] disabled:bg-slate-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Role
              </label>
              <select
                disabled={!canInviteMembers || isLoading}
                value={inviteForm.role}
                onChange={(e) =>
                  setInviteForm((prev) => ({
                    ...prev,
                    role: e.target.value as WorkspaceRoleCode,
                  }))
                }
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-[#6d28ff] disabled:bg-slate-100"
              >
                {roleOptions.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Note
              </label>
              <textarea
                disabled={!canInviteMembers || isLoading}
                rows={3}
                value={inviteForm.note}
                onChange={(e) =>
                  setInviteForm((prev) => ({
                    ...prev,
                    note: e.target.value,
                  }))
                }
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-[#6d28ff] disabled:bg-slate-100"
              />
            </div>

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
                disabled={!canInviteMembers || isLoading}
                className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
              >
                {isLoading ? "Sending Invite..." : "Send Invitation"}
              </button>
            </div>
          </form>
        </ModalShell>
      </div>
    </AccountDashboardShell>
  );
}