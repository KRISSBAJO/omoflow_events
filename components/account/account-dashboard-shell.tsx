"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronRight,
  MoreHorizontal,
  ShieldCheck,
} from "lucide-react";
import {
  accountNavItems,
  type AccountSectionKey,
} from "@/lib/account-navigation";
import { useAuthStore } from "@/store/use-auth-store";

type AccountDashboardShellProps = {
  activeSection: AccountSectionKey;
  children: ReactNode;
};

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

const topTabs: AccountSectionKey[] = [
  "overview",
  "orders",
  "favorites",
  "sales",
  "wallet",
  "security",
  "account",
  "workspace",
];

function getDisplayName(user: ReturnType<typeof useAuthStore.getState>["user"]) {
  if (!user) return "My Account";
  return user.username || user.email || "My Account";
}

export function AccountDashboardShell({
  activeSection,
  children,
}: AccountDashboardShellProps) {
  const user = useAuthStore((state) => state.user);

  const activeItem =
    accountNavItems.find((item) => item.key === activeSection) ??
    accountNavItems[0];

  const displayName = getDisplayName(user);
  const email = user?.email ?? "No email";

  return (
    <section className="min-h-screen bg-[#f5f7fb]">
      <div className="mx-auto max-w-[1440px] px-4 py-4 sm:px-6 lg:px-8 lg:py-6">
        <div className="mb-4 flex flex-wrap items-center gap-2 text-[13px] text-slate-500">
          <Link href="/" className="transition hover:text-slate-900">
            Home
          </Link>
          <ChevronRight className="h-4 w-4" />
          <Link
            href="/myAccount/manage"
            className="transition hover:text-slate-900"
          >
            My Account
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span className="font-medium text-slate-900">{activeItem.label}</span>
        </div>

        <div className="grid gap-5 pt-16 xl:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="xl:sticky xl:top-6 xl:self-start">
            <div className="overflow-hidden rounded-[28px] border border-slate-200/80 bg-white shadow-[0_12px_36px_rgba(15,23,42,0.05)]">
              <div className="border-b border-slate-100 px-5 py-5">
                <div className="flex items-start gap-4">
                  <div className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-slate-100 ring-1 ring-slate-200">
                    <Image
                      src="/images/profile-avatar.jpg"
                      alt={displayName}
                      fill
                      className="object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-[15px] font-semibold text-slate-950">
                      {displayName}
                    </h2>
                    <p className="truncate text-sm text-slate-500">
                      {email}
                    </p>

                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#f3ecff] px-2.5 py-1 text-[11px] font-semibold text-[#6d28ff]">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {user?.status === "ACTIVE" ? "Active" : "User"}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                  >
                    <MoreHorizontal className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="p-3">
                <nav className="space-y-1">
                  {accountNavItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = item.key === activeSection;

                    return (
                      <Link
                        key={item.key}
                        href={item.href}
                        className={cx(
                          "group flex items-center gap-3 rounded-2xl px-3 py-3 transition",
                          isActive
                            ? "bg-[#f5efff] text-slate-950"
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-950",
                        )}
                      >
                        <span
                          className={cx(
                            "inline-flex h-10 w-10 items-center justify-center rounded-xl transition",
                            isActive ? "bg-white shadow-sm" : "bg-slate-100",
                          )}
                        >
                          <Icon className="h-4.5 w-4.5 text-[#6d28ff]" />
                        </span>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold">{item.label}</p>
                          <p className="truncate text-xs text-slate-500">
                            {item.description}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </nav>
              </div>
            </div>
          </aside>

          <div className="min-w-0 space-y-4">
            <div className="overflow-x-auto">
              <div className="inline-flex min-w-full items-center gap-2 rounded-[22px] border border-slate-200/80 bg-white p-2 shadow-[0_10px_30px_rgba(15,23,42,0.04)]">
                {topTabs.map((key) => {
                  const item = accountNavItems.find((nav) => nav.key === key);
                  if (!item) return null;

                  const Icon = item.icon;
                  const isActive = item.key === activeSection;

                  return (
                    <Link
                      key={item.key}
                      href={item.href}
                      className={cx(
                        "inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition",
                        isActive
                          ? "bg-[#6d28ff] text-white shadow-[0_10px_24px_rgba(109,40,255,0.28)]"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-950",
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="rounded-[30px] border border-slate-200/80 bg-white shadow-[0_16px_40px_rgba(15,23,42,0.06)]">
              <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
                <div className="flex flex-col gap-1">
                  <h1 className="text-[22px] font-semibold tracking-[-0.03em] text-slate-950 sm:text-[26px]">
                    {getPageTitle(activeSection)}
                  </h1>
                  <p className="text-sm text-slate-500">
                    {getPageDescription(activeSection)}
                  </p>
                </div>
              </div>

              <div className="px-5 py-5 sm:px-6 sm:py-6">{children}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function getPageTitle(section: AccountSectionKey) {
  switch (section) {
    case "orders":
      return "Orders";
    case "favorites":
      return "Favorites";
    case "sales":
      return "Sales";
    case "wallet":
      return "Wallet";
    case "security":
      return "Security";
    case "account":
      return "Account";
    case "workspace":
      return "Workspace";
    default:
      return "Overview";
  }
}

function getPageDescription(section: AccountSectionKey) {
  switch (section) {
    case "orders":
      return "Track purchases, bookings, and order history.";
    case "favorites":
      return "Manage your saved events and creators.";
    case "sales":
      return "Review ticket listings and sales activity.";
    case "wallet":
      return "Check balances, credits, and payouts.";
    case "security":
      return "Protect your account and manage verification.";
    case "account":
      return "Update profile details and preferences.";
    case "workspace":
      return "Manage your organizer workspace, team members, and access.";
    default:
      return "A clean summary of your account activity.";
  }
}