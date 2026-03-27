"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";
import { GuestGuard } from "@/components/guards/guest-guard";
import { useAuth } from "@/hooks/use-auth";

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function isValidUsername(username: string) {
  return /^[a-zA-Z0-9._-]{3,64}$/.test(username);
}

function getPasswordChecks(password: string) {
  return {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSymbol: /[^A-Za-z0-9]/.test(password),
  };
}

function isStrongPassword(password: string) {
  const checks = getPasswordChecks(password);
  return Object.values(checks).every(Boolean);
}

export default function AcceptInvitePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { acceptInvite, isLoading } = useAuth();

  const token = searchParams.get("token") ?? "";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const usernameValue = username.trim();
  const usernameValid = useMemo(() => {
    if (!usernameValue) return true;
    return isValidUsername(usernameValue);
  }, [usernameValue]);

  const passwordStrong = useMemo(() => isStrongPassword(password), [password]);
  const passwordsMatch = useMemo(() => {
    if (!confirmPassword) return true;
    return password === confirmPassword;
  }, [password, confirmPassword]);

  const disabled =
    !token ||
    !password ||
    !confirmPassword ||
    !usernameValid ||
    !passwordStrong ||
    !passwordsMatch ||
    isLoading;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!token) {
      setError("Invite token is missing.");
      return;
    }

    if (usernameValue && !isValidUsername(usernameValue)) {
      setError(
        "Username must be 3-64 characters and may contain letters, numbers, dots, underscores, or hyphens.",
      );
      return;
    }

    if (!isStrongPassword(password)) {
      setError(
        "Password must be at least 8 characters and include uppercase, lowercase, number, and symbol.",
      );
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      await acceptInvite({
        token,
        username: usernameValue || undefined,
        password,
      });

      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invite acceptance failed.");
    }
  }

  return (
    <GuestGuard>
      <section className="min-h-screen bg-[radial-gradient(circle_at_top_left,#f5f3ff_0%,#f8fafc_32%,#ffffff_72%)] px-4 py-10 sm:px-6">
        <div className="mx-auto flex min-h-[88vh] max-w-7xl items-center justify-center">
          <div className="grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-[34px] border border-white/70 bg-white/92 shadow-[0_28px_90px_rgba(15,23,42,0.12)] backdrop-blur lg:grid-cols-[1.02fr_0.98fr]">
            <div className="hidden bg-[linear-gradient(135deg,#0f172a_0%,#111827_45%,#1e293b_100%)] p-10 text-white lg:flex lg:flex-col lg:justify-between">
              <div>
                <div className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/80">
                  Invitation setup
                </div>

                <h1 className="mt-6 text-4xl font-semibold tracking-[-0.06em]">
                  Accept your invite
                </h1>

                <p className="mt-4 max-w-md text-sm leading-7 text-white/75">
                  Complete your account by choosing a password and optionally a
                  username, then continue directly into the app.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-sm font-semibold">Secure activation</p>
                <p className="mt-2 text-sm leading-6 text-white/70">
                  This invitation link activates your account and signs you in when
                  the setup is complete.
                </p>
              </div>
            </div>

            <div className="p-6 sm:p-8 md:p-10">
              <div className="mx-auto w-full max-w-md">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#6d28ff_0%,#8b5cf6_100%)] text-white shadow-[0_10px_30px_rgba(109,40,255,0.28)]">
                  <Mail className="h-5 w-5" />
                </div>

                <h2 className="mt-5 text-3xl font-semibold tracking-[-0.05em] text-slate-950">
                  Accept invite
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Choose your password and finish setting up your account.
                </p>

                {!token ? (
                  <div className="mt-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0" />
                    <p>
                      Invite token is missing. Open the full invitation link from
                      your email.
                    </p>
                  </div>
                ) : null}

                <form onSubmit={handleSubmit} className="mt-8 space-y-4">
                  <FieldShell
                    label="Username (optional)"
                    icon={<UserRound className="h-4.5 w-4.5" />}
                  >
                    <input
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      autoComplete="username"
                      placeholder="Choose a username later if you want"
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
                        aria-label={showPassword ? "Hide password" : "Show password"}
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
                      autoComplete="new-password"
                      placeholder="Create password"
                      className="w-full bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400"
                    />
                  </FieldShell>

                  <FieldShell
                    label="Confirm Password"
                    icon={<LockKeyhole className="h-4.5 w-4.5" />}
                    rightSlot={
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        aria-label={
                          showConfirmPassword
                            ? "Hide confirm password"
                            : "Show confirm password"
                        }
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-4.5 w-4.5" />
                        ) : (
                          <Eye className="h-4.5 w-4.5" />
                        )}
                      </button>
                    }
                  >
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      autoComplete="new-password"
                      placeholder="Confirm password"
                      className="w-full bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400"
                    />
                  </FieldShell>

                  <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                    <p className="text-xs leading-6 text-slate-500">
                      Use at least 8 characters with uppercase, lowercase, number,
                      and symbol.
                    </p>
                    {!usernameValid && usernameValue ? (
                      <p className="mt-1 text-xs font-medium text-red-600">
                        Username format is invalid.
                      </p>
                    ) : null}
                    {!passwordsMatch && confirmPassword ? (
                      <p className="mt-1 text-xs font-medium text-red-600">
                        Passwords do not match.
                      </p>
                    ) : null}
                  </div>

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
                    {isLoading ? "Accepting invite..." : "Accept invite"}
                    {!isLoading ? <ArrowRight className="h-4.5 w-4.5" /> : null}
                  </button>

                  <div className="text-center text-sm text-slate-500">
                    Need a new invite?{" "}
                    <Link
                      href="/resend-verification"
                      className="font-semibold text-slate-950 transition hover:text-[#6d28ff]"
                    >
                      Get help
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