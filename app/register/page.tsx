"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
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

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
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

export default function RegisterPage() {
  const router = useRouter();
  const { register, isLoading } = useAuth();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const emailValid = useMemo(
    () => isValidEmail(form.email.trim()),
    [form.email],
  );

  const passwordStrong = useMemo(
    () => isStrongPassword(form.password),
    [form.password],
  );

  const passwordsMatch = useMemo(() => {
    if (!form.confirmPassword) return true;
    return form.password === form.confirmPassword;
  }, [form.password, form.confirmPassword]);

  const isDisabled = useMemo(() => {
    return (
      !form.firstName.trim() ||
      !form.lastName.trim() ||
      !form.email.trim() ||
      !form.password ||
      !form.confirmPassword ||
      !emailValid ||
      !passwordStrong ||
      !passwordsMatch ||
      isLoading
    );
  }, [form, emailValid, passwordStrong, passwordsMatch, isLoading]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const firstName = form.firstName.trim();
    const lastName = form.lastName.trim();
    const email = form.email.trim().toLowerCase();

    if (!firstName || !lastName) {
      setError("First name and last name are required.");
      return;
    }

    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!isStrongPassword(form.password)) {
      setError(
        "Password must be at least 8 characters and include uppercase, lowercase, number, and symbol.",
      );
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      const result = await register({
        firstName,
        lastName,
        email,
        password: form.password,
      });

      setSubmittedEmail(email);
      setSuccessMessage(
        result.message || "Registration successful. Please verify your email.",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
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
                Check your email
              </h1>

              <p className="mt-3 text-sm leading-7 text-slate-600">
                {successMessage}
              </p>

              <div className="mt-5 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
                  Verification sent to
                </p>
                <p className="mt-2 break-all text-sm font-medium text-slate-800">
                  {submittedEmail}
                </p>
              </div>

              <div className="mt-6 space-y-3">
                <button
                  type="button"
                  onClick={() => router.push("/login")}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#111827_0%,#0f172a_100%)] px-5 py-3.5 text-sm font-semibold text-white shadow-[0_16px_40px_rgba(15,23,42,0.18)] transition hover:-translate-y-0.5"
                >
                  Go to sign in
                  <ArrowRight className="h-4.5 w-4.5" />
                </button>

                <button
                  type="button"
                  onClick={() => router.push("/")}
                  className="inline-flex w-full items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Return home
                </button>
              </div>

              <p className="mt-5 text-center text-xs leading-6 text-slate-400">
                You can add more profile details later after signing in.
              </p>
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
                  OmoFlow Events
                </div>

                <h1 className="mt-6 text-4xl font-semibold tracking-[-0.06em]">
                  Create your account
                </h1>

                <p className="mt-4 max-w-md text-sm leading-7 text-white/75">
                  A simpler signup flow. Just the essentials now, and the rest can
                  be updated later inside your account.
                </p>
              </div>

              <div className="space-y-4">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm font-semibold">What happens next</p>
                  <p className="mt-2 text-sm leading-6 text-white/70">
                    Create your account, verify your email, then sign in and stay
                    on the homepage while your header routes you where you need to go.
                  </p>
                </div>

                <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
                  <Mail className="h-5 w-5 text-violet-300" />
                  <p className="text-sm text-white/75">
                    Username can be added later from account settings.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-8 md:p-10">
              <div className="mx-auto w-full max-w-md">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#6d28ff_0%,#8b5cf6_100%)] text-white shadow-[0_10px_30px_rgba(109,40,255,0.28)]">
                  <UserRound className="h-5 w-5" />
                </div>

                <h2 className="mt-5 text-3xl font-semibold tracking-[-0.05em] text-slate-950">
                  Sign up
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Start with the essentials. You can complete the rest later.
                </p>

                <form onSubmit={handleSubmit} className="mt-8 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <FieldShell
                      label="First Name"
                      icon={<UserRound className="h-4.5 w-4.5" />}
                    >
                      <input
                        value={form.firstName}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, firstName: e.target.value }))
                        }
                        autoComplete="given-name"
                        placeholder="First name"
                        className="w-full bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400"
                      />
                    </FieldShell>

                    <FieldShell
                      label="Last Name"
                      icon={<UserRound className="h-4.5 w-4.5" />}
                    >
                      <input
                        value={form.lastName}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, lastName: e.target.value }))
                        }
                        autoComplete="family-name"
                        placeholder="Last name"
                        className="w-full bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400"
                      />
                    </FieldShell>
                  </div>

                  <FieldShell
                    label="Email"
                    icon={<Mail className="h-4.5 w-4.5" />}
                  >
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, email: e.target.value }))
                      }
                      autoComplete="email"
                      placeholder="Enter your email"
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
                      value={form.password}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, password: e.target.value }))
                      }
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
                      value={form.confirmPassword}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          confirmPassword: e.target.value,
                        }))
                      }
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
                    {!passwordsMatch && form.confirmPassword ? (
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
                    disabled={isDisabled}
                    className={cx(
                      "inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-sm font-semibold text-white transition-all duration-200",
                      isDisabled
                        ? "cursor-not-allowed bg-slate-300"
                        : "bg-[linear-gradient(135deg,#111827_0%,#0f172a_45%,#1e293b_100%)] shadow-[0_18px_44px_rgba(15,23,42,0.20)] hover:-translate-y-0.5",
                    )}
                  >
                    {isLoading ? "Creating account..." : "Create account"}
                    {!isLoading ? <ArrowRight className="h-4.5 w-4.5" /> : null}
                  </button>

                  <div className="pt-1 text-center text-sm text-slate-500">
                    Already have an account?{" "}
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