"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Home,
  LockKeyhole,
  Mail,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { GuestGuard } from "@/components/guards/guest-guard";
import { useAuth } from "@/hooks/use-auth";

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const next = useMemo(() => searchParams.get("next") || "/", [searchParams]);
  const { login, isLoading } = useAuth();

  const [identity, setIdentity] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const isDisabled = !identity.trim() || !password.trim() || isLoading;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    try {
      await login({
        identity: identity.trim(),
        password,
      });

      router.replace(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    }
  }

  return (
    <GuestGuard>
      <section className="min-h-screen bg-[radial-gradient(circle_at_top_left,#f5f3ff_0%,#f8fafc_32%,#ffffff_72%)]">
        <div className="mx-auto grid min-h-screen max-w-7xl grid-cols-1 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="hidden px-8 py-12 lg:flex lg:items-center xl:px-14">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-700 shadow-sm">
                <ShieldCheck className="h-4 w-4 text-[#6d28ff]" />
                Secure access
              </div>

              <h1 className="mt-8 text-5xl font-semibold leading-[1.02] tracking-[-0.06em] text-slate-950">
                Welcome back to your account.
              </h1>

              <p className="mt-5 max-w-lg text-base leading-8 text-slate-600">
                Sign in to continue your experience and move into your account,
                tickets, workspace, and organizer tools from the homepage flow.
              </p>

              <div className="mt-10 rounded-[32px] border border-slate-200 bg-white p-7 shadow-[0_20px_60px_rgba(15,23,42,0.06)]">
                <div className="flex items-start gap-4">
                  <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#f3ecff] text-[#6d28ff]">
                    <ArrowRight className="h-5 w-5" />
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold tracking-[-0.03em] text-slate-950">
                      Smooth account access
                    </h3>
                    <p className="mt-2 text-sm leading-7 text-slate-600">
                      A focused sign-in experience with cleaner recovery links,
                      better navigation, and a calmer account entry point.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/forgot-password"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-[#6d28ff]/25 hover:text-[#6d28ff]"
                >
                  <Mail className="h-4 w-4" />
                  Forgot password
                </Link>

                <Link
                  href="/resend-verification"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-[#6d28ff]/25 hover:text-[#6d28ff]"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Resend verification
                </Link>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
            <div className="w-full max-w-md">
              <div className="overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
                <div className="border-b border-slate-100 px-6 pb-4 pt-6 sm:px-8">
                  <div className="flex items-center justify-between gap-3">
                    <Link
                      href="/"
                      className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-600 transition hover:border-[#6d28ff]/25 hover:text-[#6d28ff]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Return home
                    </Link>

                    <Link
                      href="/forgot-password"
                      className="text-sm font-medium text-[#6d28ff] transition hover:text-[#5b21b6]"
                    >
                      Forgot password?
                    </Link>
                  </div>

                  <div className="mt-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#111827] text-white">
                    <LockKeyhole className="h-5 w-5" />
                  </div>

                  <h2 className="mt-5 text-3xl font-semibold tracking-[-0.05em] text-slate-950">
                    Sign in
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Enter your details to continue.
                  </p>
                </div>

                <form
                  onSubmit={handleSubmit}
                  className="px-6 py-6 sm:px-8 sm:py-8"
                >
                  <div className="space-y-5">
                    <FieldShell
                      label="Email or Username"
                      icon={<UserRound className="h-4.5 w-4.5" />}
                    >
                      <input
                        value={identity}
                        onChange={(e) => setIdentity(e.target.value)}
                        autoComplete="username"
                        placeholder="Enter email or username"
                        className="w-full bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400"
                      />
                    </FieldShell>

                    <FieldShell
                      label="Password"
                      icon={<LockKeyhole className="h-4.5 w-4.5" />}
                      rightSlot={
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                        >
                          {showPassword ? (
                            <EyeOff className="h-4.5 w-4.5" />
                          ) : (
                            <Eye className="h-4.5 w-4.5" />
                          )}
                        </button>
                      }
                    >
                      <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                        placeholder="Enter password"
                        className="w-full bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400"
                      />
                    </FieldShell>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <label className="inline-flex items-center gap-2 text-sm text-slate-600">
                      <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-slate-300 text-[#6d28ff] focus:ring-[#6d28ff]"
                      />
                      Remember me
                    </label>

                    <Link
                      href="/resend-verification"
                      className="text-sm font-medium text-slate-600 transition hover:text-[#6d28ff]"
                    >
                      Resend verification
                    </Link>
                  </div>

                  {error ? (
                    <div className="mt-5 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                      <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0" />
                      <p>{error}</p>
                    </div>
                  ) : null}

                  <button
                    type="submit"
                    disabled={isDisabled}
                    className={cx(
                      "mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-sm font-semibold text-white transition-all duration-200",
                      isDisabled
                        ? "cursor-not-allowed bg-slate-300"
                        : "bg-slate-950 shadow-[0_16px_38px_rgba(15,23,42,0.18)] hover:-translate-y-0.5 hover:bg-slate-900",
                    )}
                  >
                    {isLoading ? "Signing in..." : "Sign in"}
                    {!isLoading ? <ArrowRight className="h-4.5 w-4.5" /> : null}
                  </button>

                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <Link
                      href="/forgot-password"
                      className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-slate-950"
                    >
                      <Mail className="h-4 w-4" />
                      Forgot password
                    </Link>

                    <Link
                      href="/"
                      className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-slate-950"
                    >
                      <Home className="h-4 w-4" />
                      Return home
                    </Link>
                  </div>

                  <div className="mt-6 text-center text-sm text-slate-500">
                    Don&apos;t have an account?{" "}
                    <Link
                      href="/register"
                      className="font-semibold text-slate-950 transition hover:text-[#6d28ff]"
                    >
                      Create one
                    </Link>
                  </div>
                </form>
              </div>

              <div className="mt-4 flex items-center justify-center gap-3 text-center text-xs leading-6 text-slate-400">
                <span>Clean, secure, and simple access.</span>
                <span className="hidden h-1 w-1 rounded-full bg-slate-300 sm:inline-block" />
                <Link
                  href="/"
                  className="font-medium text-slate-500 transition hover:text-slate-700"
                >
                  Back home
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </GuestGuard>
  );
}

function FieldShell({
  label,
  icon,
  children,
  rightSlot,
}: {
  label: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  rightSlot?: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2.5 block text-sm font-medium text-slate-700">
        {label}
      </span>
      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 transition focus-within:border-slate-900 focus-within:bg-white focus-within:shadow-[0_0_0_4px_rgba(109,40,255,0.06)]">
        <span className="text-slate-400">{icon}</span>
        <div className="min-w-0 flex-1">{children}</div>
        {rightSlot}
      </div>
    </label>
  );
}