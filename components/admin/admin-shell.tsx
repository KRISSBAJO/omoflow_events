"use client";

import Link from "next/link";
import {
  BarChart3,
  Building2,
  ChevronRight,
  CreditCard,
  LayoutDashboard,
  Megaphone,
  MoreHorizontal,
  Receipt,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Ticket,
  UserCog,
  Users,
} from "lucide-react";
import type { ReactNode } from "react";

export type AdminSectionKey =
  | "overview"
  | "users"
  | "organizers"
  | "events"
  | "orders"
  | "payouts"
  | "analytics"
  | "audit"
  | "marketing"
  | "roles"
  | "permissions"
  | "security"
  | "settings";

type AdminShellProps = {
  activeSection: AdminSectionKey;
  title: string;
  description: string;
  children: ReactNode;
};

const BRAND = {
  primary: "#6D28FF",
  primarySoft: "#F4EEFF",
};

const adminNav = [
  { id: "overview", label: "Overview", href: "/admin", icon: LayoutDashboard },
  { id: "users", label: "Users", href: "/admin/users", icon: Users },
  { id: "organizers", label: "Organizers", href: "/admin/organizers", icon: Building2 },
  { id: "events", label: "Events", href: "/admin/events", icon: Ticket },
  { id: "orders", label: "Orders", href: "/admin/orders", icon: Receipt },
  { id: "payouts", label: "Payouts", href: "/admin/payouts", icon: CreditCard },
  { id: "analytics", label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  { id: "audit", label: "Audit Trail", href: "/admin/audit", icon: Search },
  { id: "marketing", label: "Marketing", href: "/admin/marketing", icon: Megaphone },
  { id: "roles", label: "Roles & Access", href: "/admin/roles", icon: UserCog },
  { id: "permissions", label: "Permissions", href: "/admin/permissions", icon: ShieldCheck },
  { id: "security", label: "Security", href: "/admin/security", icon: ShieldCheck },
  { id: "settings", label: "Platform Settings", href: "/admin/settings", icon: Settings },
] as const;

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function AdminShell({
  activeSection,
  title,
  description,
  children,
}: AdminShellProps) {
  return (
    <section className="min-h-screen bg-[#F8F8FC]">
      <div className="border-b border-slate-200 bg-white/92 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1680px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-xl font-semibold tracking-[-0.04em] text-slate-950"
            >
              Omo<span className="text-[#6D28FF]">Show</span>
            </Link>

            <div className="hidden h-6 w-px bg-slate-200 md:block" />

            <div className="hidden items-center gap-2 md:flex">
              <span
                className="inline-flex h-9 w-9 items-center justify-center rounded-2xl"
                style={{ backgroundColor: BRAND.primarySoft, color: BRAND.primary }}
              >
                <Sparkles className="h-4.5 w-4.5" />
              </span>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">
                Admin
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden lg:flex items-center gap-3 rounded-full border border-slate-200 bg-white px-4 py-2.5">
              <Search className="h-4.5 w-4.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search users, organizers, events..."
                className="w-[280px] bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
              />
            </div>

            <button
              type="button"
              aria-label="More options"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50"
            >
              <MoreHorizontal className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1680px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="grid gap-6 xl:grid-cols-[290px_minmax(0,1fr)]">
          <aside className="rounded-[30px] border border-slate-200 bg-white p-4 shadow-[0_14px_36px_rgba(15,23,42,0.05)] xl:sticky xl:top-[96px] xl:h-[calc(100vh-128px)]">
            <div className="flex h-full flex-col">
              <div className="mb-6 flex items-center gap-3 px-2 pt-2">
                <div
                  className="inline-flex h-11 w-11 items-center justify-center rounded-2xl"
                  style={{ backgroundColor: BRAND.primarySoft, color: BRAND.primary }}
                >
                  <ShieldCheck className="h-5 w-5" />
                </div>

                <div>
                  <p className="text-sm font-semibold tracking-[-0.02em] text-slate-950">
                    Admin Control
                  </p>
                  <p className="text-xs text-slate-500">Platform governance</p>
                </div>
              </div>

              <div className="space-y-1">
                {adminNav.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.id === activeSection;

                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      className={cx(
                        "flex items-center gap-3 rounded-2xl px-4 py-3 transition",
                        isActive
                          ? "text-slate-950"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                      )}
                      style={isActive ? { backgroundColor: BRAND.primarySoft } : undefined}
                    >
                      <span
                        className="inline-flex h-10 w-10 items-center justify-center rounded-2xl"
                        style={{
                          backgroundColor: isActive ? "#FFFFFF" : "#F8FAFC",
                          color: BRAND.primary,
                        }}
                      >
                        <Icon className="h-4.5 w-4.5" />
                      </span>
                      <span className="text-sm font-medium">{item.label}</span>
                    </Link>
                  );
                })}
              </div>

              <div className="mt-auto border-t border-slate-100 px-2 pb-2 pt-5">
                <div className="rounded-[22px] bg-slate-50 px-4 py-4">
                  <p className="text-sm font-semibold text-slate-950">Platform status</p>
                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    Centralized control for users, organizers, events, and payouts.
                  </p>
                </div>
              </div>
            </div>
          </aside>

          <div className="space-y-6">
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
                <Link href="/" className="transition hover:text-slate-900">
                  Home
                </Link>
                <ChevronRight className="h-4 w-4" />
                <Link href="/admin" className="transition hover:text-slate-900">
                  Admin
                </Link>
                <ChevronRight className="h-4 w-4" />
                <span className="font-medium text-slate-900">{title}</span>
              </div>

              <h1 className="text-3xl font-semibold tracking-[-0.045em] text-slate-950 md:text-4xl">
                {title}
              </h1>

              <p className="max-w-3xl text-sm leading-7 text-slate-600 md:text-base">
                {description}
              </p>
            </div>

            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
