"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";

export default function VerifyEmailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { verifyEmail, isLoading } = useAuth();

  const [message, setMessage] = useState("Verifying your email...");
  const [error, setError] = useState("");

  useEffect(() => {
    const token = searchParams.get("token");

    if (!token) {
      setError("Verification token is missing.");
      return;
    }

    void (async () => {
      try {
        await verifyEmail(token);
        setMessage("Email verified successfully. Redirecting...");
        router.replace("/account");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Verification failed.");
      }
    })();
  }, [router, searchParams, verifyEmail]);

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-md rounded-2xl border bg-white p-6 shadow-sm">
        {error ? (
          <p className="text-sm text-red-600">{error}</p>
        ) : (
          <p className="text-sm text-slate-700">
            {isLoading ? "Please wait..." : message}
          </p>
        )}
      </div>
    </main>
  );
}