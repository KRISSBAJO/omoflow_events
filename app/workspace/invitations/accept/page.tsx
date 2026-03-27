"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthGuard } from "@/components/guards/auth-guard";
import { useWorkspaces } from "@/hooks/use-workspaces";

export default function AcceptWorkspaceInvitationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const { acceptInvitation, isLoading } = useWorkspaces();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleAccept() {
    setError("");
    setSuccess("");

    try {
      await acceptInvitation({ token });
      setSuccess("Invitation accepted successfully.");
      setTimeout(() => {
        router.push("/workspace");
      }, 900);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to accept invitation",
      );
    }
  }

  return (
    <AuthGuard>
      <div className="mx-auto flex min-h-[70vh] max-w-xl items-center px-6 py-10">
        <div className="w-full rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-semibold text-slate-950">
            Accept workspace invitation
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Confirm your invitation to join the workspace.
          </p>

          <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
            Token: {token || "No invitation token found"}
          </div>

          {error ? (
            <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          {success ? (
            <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {success}
            </div>
          ) : null}

          <button
            type="button"
            disabled={!token || isLoading}
            onClick={handleAccept}
            className="mt-6 w-full rounded-full bg-[#6D28FF] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
          >
            {isLoading ? "Accepting..." : "Accept invitation"}
          </button>
        </div>
      </div>
    </AuthGuard>
  );
}