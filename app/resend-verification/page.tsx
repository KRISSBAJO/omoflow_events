"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, CheckCircle2, Mail } from "lucide-react";
import { GuestGuard } from "@/components/guards/guest-guard";
import { useAuth } from "@/hooks/use-auth";

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export default function ResendVerificationPage() {
  const { resendVerification, isLoading } = useAuth();

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const disabled = !email.trim() || !isValidEmail(email.trim()) || isLoading;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!isValidEmail(normalizedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      const result = await resendVerification({ email: normalizedEmail });
      setSuccessMessage(
        result.message ||
          "If the account exists and is pending verification, a new email has been sent.",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed.");
    }
  }

  if (successMessage) {
    return (
      <GuestGuard>
        <section className="min-h-screen bg-[radial-gradient(circle_at_top_left,#f5f3ff_0%,#f8fafc_32%,#ffffff_72%)] px-4 py-10 sm:px-6">
          <div className="mx-auto flex min-h-[80vh] max-w-xl items-center justify-center">
            <div className="w-full rounded-[30px] border border-white/70 bg-white/95 p-7 shadow-[0_24px_70px_rgba(15,23,42,0.10)] backdrop-blur sm:p-8">
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#10b981_0%,#059669_100%)] text-white shadow-[0_10px_24px_rgba(16,185,129,0.25)]">
                <CheckCircle2 className="h-6 w-6" />
              </div>

              <h1 className="mt-5 text-3xl font-semibold tracking-[-0.05em] text-slate-950">
                Verification email sent
              </h1>

              <p className="mt-3 text-sm leading-7 text-slate-600">
                {successMessage}
              </p>

              <div className="mt-6 space-y-3">
                <Link
                  href="/login"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#111827_0%,#0f172a_100%)] px-5 py-3.5 text-sm font-semibold text-white shadow-[0_16px_40px_rgba(15,23,42,0.18)] transition hover:-translate-y-0.5"
                >
                  Back to sign in
                  <ArrowRight className="h-4.5 w-4.5" />
                </Link>

                <Link
                  href="/"
                  className="inline-flex w-full items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Return home
                </Link>
              </div>
            </div>
          </div>
        </section>
      </GuestGuard>
    );
  }

  return (
    <GuestGuard>
      <section className="min-h-screen bg-[radial-gradient(circle_at_top_left,#f5f3ff_0%,#f8fafc_32%,#ffffff_72%)] px-4 py-10 sm:px-6">
        <div className="mx-auto flex min-h-[88vh] max-w-7xl items-center justify-center">
          <div className="grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-[34px] border border-white/70 bg-white/92 shadow-[0_28px_90px_rgba(15,23,42,0.12)] backdrop-blur lg:grid-cols-[1.02fr_0.98fr]">
            <div className="hidden bg-[linear-gradient(135deg,#0f172a_0%,#111827_45%,#1e293b_100%)] p-10 text-white lg:flex lg:flex-col lg:justify-between">
              <div>
                <div className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/80">
                  Email verification
                </div>

                <h1 className="mt-6 text-4xl font-semibold tracking-[-0.06em]">
                  Resend verification
                </h1>

                <p className="mt-4 max-w-md text-sm leading-7 text-white/75">
                  If your account is still pending verification, we’ll send a fresh
                  email to help you continue.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-sm font-semibold">Quick recovery</p>
                <p className="mt-2 text-sm leading-6 text-white/70">
                  Enter the email you used during signup and request a new
                  verification link.
                </p>
              </div>
            </div>

            <div className="p-6 sm:p-8 md:p-10">
              <div className="mx-auto w-full max-w-md">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#6d28ff_0%,#8b5cf6_100%)] text-white shadow-[0_10px_30px_rgba(109,40,255,0.28)]">
                  <Mail className="h-5 w-5" />
                </div>

                <h2 className="mt-5 text-3xl font-semibold tracking-[-0.05em] text-slate-950">
                  Resend verification
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Enter your email to receive a new verification link.
                </p>

                <form onSubmit={handleSubmit} className="mt-8 space-y-4">
                  <label className="block">
                    <span className="mb-2.5 block text-sm font-medium text-slate-700">
                      Email
                    </span>
                    <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 transition focus-within:border-slate-900 focus-within:bg-white focus-within:shadow-[0_0_0_4px_rgba(109,40,255,0.06)]">
                      <span className="text-slate-400">
                        <Mail className="h-4.5 w-4.5" />
                      </span>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                        placeholder="Enter your email"
                        className="w-full bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400"
                      />
                    </div>
                  </label>

                  {error ? (
                    <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                      <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0" />
                      <p>{error}</p>
                    </div>
                  ) : null}

                  <button
                    type="submit"
                    disabled={disabled}
                    className={cx(
                      "inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-sm font-semibold text-white transition-all duration-200",
                      disabled
                        ? "cursor-not-allowed bg-slate-300"
                        : "bg-[linear-gradient(135deg,#111827_0%,#0f172a_45%,#1e293b_100%)] shadow-[0_18px_44px_rgba(15,23,42,0.20)] hover:-translate-y-0.5",
                    )}
                  >
                    {isLoading ? "Sending verification..." : "Resend verification"}
                    {!isLoading ? <ArrowRight className="h-4.5 w-4.5" /> : null}
                  </button>

                  <div className="text-center text-sm text-slate-500">
                    Already verified?{" "}
                    <Link
                      href="/login"
                      className="font-semibold text-slate-950 transition hover:text-[#6d28ff]"
                    >
                      Sign in
                    </Link>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </GuestGuard>
  );
}