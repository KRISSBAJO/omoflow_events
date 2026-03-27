"use client";

import { useState } from "react";
import { AccountDashboardShell } from "@/components/account/account-dashboard-shell";
import { useUsers } from "@/hooks/use-users";

export function AccountSecurityPage() {
  const { isLoading, changeMyPassword } = useUsers();

  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      await changeMyPassword(form);
      setForm({
        currentPassword: "",
        newPassword: "",
      });
      setSuccess("Password changed successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to change password",
      );
    }
  }

  return (
    <AccountDashboardShell activeSection="security">
      <div className="max-w-2xl rounded-[24px] border border-slate-200/80 bg-white px-5 py-5">
        <h3 className="text-base font-semibold text-slate-950">
          Change Password
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Update your password to keep your account secure.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <input
            type="password"
            value={form.currentPassword}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                currentPassword: e.target.value,
              }))
            }
            placeholder="Current password"
            className="w-full rounded-2xl border border-slate-300 px-4 py-3"
          />

          <input
            type="password"
            value={form.newPassword}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                newPassword: e.target.value,
              }))
            }
            placeholder="New password"
            className="w-full rounded-2xl border border-slate-300 px-4 py-3"
          />

          {error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          {success ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {success}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-xl bg-[#6d28ff] px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
          >
            {isLoading ? "Updating..." : "Change Password"}
          </button>
        </form>
      </div>
    </AccountDashboardShell>
  );
}