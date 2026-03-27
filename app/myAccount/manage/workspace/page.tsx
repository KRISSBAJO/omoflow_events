"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Building2, FolderPlus, Layers3, Plus, X } from "lucide-react";
import { useWorkspaces } from "@/hooks/use-workspaces";
import { AccountDashboardShell } from "@/components/account/account-dashboard-shell";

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

export default function WorkspacePage() {
  const { workspaces, isLoading, error, loadMine, createWorkspace } =
    useWorkspaces();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
  });
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    void loadMine();
  }, [loadMine]);

  const totalWorkspaces = useMemo(() => workspaces.length, [workspaces]);

  const withDescriptions = useMemo(
    () => workspaces.filter((workspace) => Boolean(workspace.description)).length,
    [workspaces],
  );

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitError("");

    try {
      await createWorkspace({
        name: form.name,
        slug: form.slug || undefined,
        description: form.description || undefined,
      });

      setForm({
        name: "",
        slug: "",
        description: "",
      });

      setIsCreateOpen(false);
      await loadMine();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to create workspace",
      );
    }
  }

  return (
    <AccountDashboardShell activeSection="workspace">
      <div className="space-y-6">
        {error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <section className="overflow-hidden rounded-[28px] border border-slate-200/80 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.05)]">
          <div className="flex flex-col gap-5 border-b border-slate-200/80 px-5 py-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-600">
                <Building2 className="h-3.5 w-3.5" />
                Organizer Workspaces
              </div>

              <h1 className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-slate-950">
                Your Workspaces
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Manage organizer workspaces from one clean view and open each one for team access, events, and control.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
                <span className="font-semibold text-slate-950">
                  {totalWorkspaces}
                </span>{" "}
                <span className="text-slate-500">workspaces</span>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
                <span className="font-semibold text-slate-950">
                  {withDescriptions}
                </span>{" "}
                <span className="text-slate-500">with description</span>
              </div>

              <button
                type="button"
                onClick={() => setIsCreateOpen(true)}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#6d28ff] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#5b21d9]"
              >
                <Plus className="h-4 w-4" />
                Create Workspace
              </button>
            </div>
          </div>

          <div className="px-5 py-5">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-slate-950">
                Workspace Directory
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Open any workspace to manage members, roles, events, and internal organization.
              </p>
            </div>

            {isLoading ? (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-5 text-sm text-slate-500">
                Loading workspaces...
              </div>
            ) : workspaces.length === 0 ? (
              <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-700 shadow-sm">
                  <FolderPlus className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-950">
                  No workspace yet
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                  Create your first organizer workspace to manage events, team members, promotions, and operations in one place.
                </p>
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(true)}
                  className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  <Plus className="h-4 w-4" />
                  Create First Workspace
                </button>
              </div>
            ) : (
              <div className="overflow-hidden rounded-[24px] border border-slate-200">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                          Workspace
                        </th>
                        <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                          Slug
                        </th>
                        <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                          Description
                        </th>
                        <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                          Action
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-200 bg-white">
                      {workspaces.map((workspace) => (
                        <tr key={workspace.id} className="hover:bg-slate-50/80">
                          <td className="px-5 py-4">
                            <div className="flex items-start gap-3">
                              <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
                                <Layers3 className="h-4.5 w-4.5" />
                              </div>
                              <div>
                                <p className="font-medium text-slate-950">
                                  {workspace.name}
                                </p>
                                <p className="mt-1 text-sm text-slate-500">
                                  ID: {workspace.id}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-4 text-sm text-slate-600">
                            /{workspace.slug}
                          </td>

                          <td className="px-5 py-4 text-sm text-slate-600">
                            {workspace.description ? (
                              <span className="line-clamp-2">
                                {workspace.description}
                              </span>
                            ) : (
                              <span className="text-slate-400">No description</span>
                            )}
                          </td>

                          <td className="px-5 py-4 text-right">
                            <Link
                              href={`/myAccount/manage/workspace/${workspace.id}`}
                              className="inline-flex items-center justify-center rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white! transition hover:bg-brand-600"
                            >
                              Open Workspace
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </section>

        <ModalShell
          open={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
          title="Create Workspace"
          subtitle="Start a new organizer workspace with a cleaner modal flow."
        >
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Name
              </label>
              <input
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="OmoFlow Live"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-[#6d28ff]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Slug
              </label>
              <input
                value={form.slug}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, slug: e.target.value }))
                }
                placeholder="omoflow-live"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-[#6d28ff]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Description
              </label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                placeholder="Describe this organizer workspace"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-[#6d28ff]"
              />
            </div>

            {submitError ? (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {submitError}
              </div>
            ) : null}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isLoading}
                className={cx(
                  "rounded-2xl px-5 py-3 text-sm font-semibold text-white transition",
                  isLoading
                    ? "cursor-not-allowed bg-slate-300"
                    : "bg-slate-950 hover:bg-slate-800",
                )}
              >
                {isLoading ? "Creating..." : "Create Workspace"}
              </button>
            </div>
          </form>
        </ModalShell>
      </div>
    </AccountDashboardShell>
  );
}