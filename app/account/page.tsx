"use client";

import { AuthGuard } from "@/components/guards/auth-guard";
import { PermissionGuard } from "@/components/guards/permission-guard";
import { useAuth } from "@/hooks/use-auth";

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export default function AccountPage() {
  const { user, logout, isLoading } = useAuth();

  const fullName =
    user?.profile?.displayName ||
    [user?.profile?.firstName, user?.profile?.lastName]
      .filter(Boolean)
      .join(" ")
      .trim() ||
    "My Account";

  const roles =
    Array.isArray(user?.roles) && user.roles.length
      ? user.roles.join(", ")
      : "-";

  const permissions =
    Array.isArray(user?.permissions) && user.permissions.length
      ? user.permissions
      : [];

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,#f5f3ff_0%,#f8fafc_32%,#ffffff_72%)] px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <div className="overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.06)]">
            <div className="border-b border-slate-100 px-6 py-6 sm:px-8">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                Account
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-slate-950">
                {fullName}
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                Manage your profile, roles, and access.
              </p>
            </div>

            <div className="px-6 py-6 sm:px-8">
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                <InfoCard label="Email" value={user?.email || "-"} />
                <InfoCard label="Username" value={user?.username || "-"} />
                <InfoCard label="Status" value={user?.status || "-"} />
                <InfoCard
                  label="First Name"
                  value={user?.profile?.firstName || "-"}
                />
                <InfoCard
                  label="Last Name"
                  value={user?.profile?.lastName || "-"}
                />
                <InfoCard
                  label="Display Name"
                  value={user?.profile?.displayName || "-"}
                />
                <InfoCard label="Roles" value={roles} />
                <InfoCard
                  label="Country"
                  value={user?.profile?.countryCode || "-"}
                />
                <InfoCard
                  label="Timezone"
                  value={user?.profile?.timezone || "-"}
                />
              </div>

              <div className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
                <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold text-slate-950">
                        Permissions
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        Access currently available to your account.
                      </p>
                    </div>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600 shadow-sm">
                      {permissions.length} permission{permissions.length === 1 ? "" : "s"}
                    </span>
                  </div>

                  {permissions.length ? (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {permissions.map((permission) => (
                        <span
                          key={permission}
                          className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
                        >
                          {permission}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-4 text-sm text-slate-500">
                      No explicit permissions found.
                    </p>
                  )}
                </div>

                <PermissionGuard
                  permissions={["iam.users.read", "events.update.all"]}
                  fallback={
                    <div className="rounded-[28px] border border-slate-200 bg-white p-5">
                      <h2 className="text-lg font-semibold text-slate-950">
                        Privileged Area
                      </h2>
                      <p className="mt-2 text-sm leading-7 text-slate-500">
                        You do not have elevated permissions.
                      </p>
                    </div>
                  }
                >
                  <div className="rounded-[28px] border border-violet-200 bg-violet-50 p-5">
                    <h2 className="text-lg font-semibold text-slate-950">
                      Privileged Area
                    </h2>
                    <p className="mt-2 text-sm leading-7 text-slate-600">
                      This content is visible only to permitted users.
                    </p>
                  </div>
                </PermissionGuard>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => logout()}
                  disabled={isLoading}
                  className={cx(
                    "inline-flex items-center justify-center rounded-2xl px-5 py-3 text-sm font-semibold text-white transition",
                    isLoading
                      ? "cursor-not-allowed bg-red-400"
                      : "bg-red-600 hover:bg-red-700",
                  )}
                >
                  {isLoading ? "Signing out..." : "Logout"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[24px] border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
        {label}
      </p>
      <p className="mt-2 break-words text-sm font-semibold text-slate-950">
        {value}
      </p>
    </div>
  );
}