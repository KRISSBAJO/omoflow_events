"use client";

import Link from "next/link";
import {
  BadgeHelp,
  CircleDollarSign,
  CreditCard,
  Headphones,
  Home,
  ListOrdered,
  MoreHorizontal,
  RefreshCw,
  Ticket,
} from "lucide-react";

const BRAND = {
  primary: "#6D28FF",
  primaryDark: "#5B21D9",
  primarySoft: "#F4EEFF",
  borderSoft: "#E9DFFF",
};

const sidebarItems = [
  {
    id: "home",
    label: "Home",
    href: "/myTickets",
    icon: Home,
    count: null,
  },
  {
    id: "listings",
    label: "Listings",
    href: "/myTickets/listings",
    icon: ListOrdered,
    count: 0,
  },
  {
    id: "season-tickets",
    label: "Season Tickets",
    href: "/myTickets/season-tickets",
    icon: Ticket,
    count: 0,
  },
  {
    id: "sales",
    label: "Sales",
    href: "/myTickets/sales",
    icon: CircleDollarSign,
    count: 0,
    active: true,
  },
  {
    id: "faqs",
    label: "FAQs",
    href: "/myTickets/faqs",
    icon: BadgeHelp,
    count: null,
  },
  {
    id: "home-site",
    label: "OmoShow Home",
    href: "/",
    icon: Home,
    count: null,
  },
  {
    id: "contact",
    label: "Contact Us",
    href: "/contact",
    icon: Headphones,
    count: null,
  },
];

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function SalesDashboardPage() {
  return (
    <section className="min-h-screen bg-[#F8F8FC]">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-xl font-semibold tracking-[-0.04em] text-slate-950">
              Omo<span className="text-[#6D28FF]">Show</span>
            </Link>
            <div className="hidden h-6 w-px bg-slate-200 md:block" />
            <p className="hidden text-sm font-medium text-slate-500 md:block">
              Sell Tickets
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              className="hidden rounded-full px-4 py-2 text-sm font-medium text-slate-600 transition hover:text-slate-950 md:inline-flex"
            >
              Organize Events
            </button>

            <button
              type="button"
              aria-label="More options"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50"
            >
              <MoreHorizontal className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="grid gap-6 xl:grid-cols-[300px_minmax(0,1fr)]">
          <aside className="rounded-[28px] border border-slate-200 bg-white p-4 shadow-[0_14px_36px_rgba(15,23,42,0.05)]">
            <div className="space-y-1">
              {sidebarItems.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    className={cx(
                      "flex items-center justify-between gap-3 rounded-2xl px-4 py-3 transition",
                      item.active
                        ? "bg-[#F4EEFF] text-slate-950"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full"
                        style={{
                          backgroundColor: item.active ? "#FFFFFF" : "#F8FAFC",
                          color: BRAND.primary,
                        }}
                      >
                        <Icon className="h-4.5 w-4.5" />
                      </span>

                      <span className="truncate text-sm font-medium">
                        {item.label}
                      </span>
                    </div>

                    {typeof item.count === "number" ? (
                      <span className="inline-flex min-w-[28px] items-center justify-center rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-500">
                        {item.count}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          </aside>

          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p
                  className="text-xs font-semibold uppercase tracking-[0.18em]"
                  style={{ color: BRAND.primary }}
                >
                  Seller center
                </p>
                <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-slate-950">
                  Sales
                </h1>
              </div>

              <button
                type="button"
                aria-label="Refresh sales"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-[0_8px_22px_rgba(15,23,42,0.05)] transition hover:text-slate-950"
              >
                <RefreshCw className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-[0_16px_40px_rgba(15,23,42,0.05)]">
              <div
                className="px-6 py-6 md:px-8 md:py-8"
                style={{
                  background:
                    "linear-gradient(135deg, #7C3AED 0%, #6D28FF 45%, #3B82F6 100%)",
                }}
              >
                <div className="flex flex-col gap-6">
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div className="flex items-start gap-4">
                      <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white/14 text-white backdrop-blur-sm">
                        <CircleDollarSign className="h-7 w-7" />
                      </div>

                      <div>
                        <h2 className="text-2xl font-semibold tracking-[-0.04em] text-white md:text-3xl">
                          No completed sales yet
                        </h2>
                        <p className="mt-2 max-w-2xl text-sm leading-7 text-white/82 md:text-base">
                          Once you create listings and complete ticket sales, your
                          performance, payouts, and activity will appear here.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="inline-flex items-center justify-center rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-100"
                    >
                      Create listing
                    </button>
                  </div>

                  <div className="grid gap-4 lg:grid-cols-2">
                    <div className="rounded-[24px] bg-white px-5 py-5 text-slate-950 shadow-[0_10px_24px_rgba(15,23,42,0.08)]">
                      <div className="flex items-start gap-4">
                        <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
                          <CreditCard className="h-5 w-5" />
                        </div>

                        <div>
                          <p className="text-base font-semibold tracking-[-0.02em]">
                            Get paid your way
                          </p>
                          <p className="mt-1 text-sm leading-6 text-slate-600">
                            Add your preferred payout method so completed sales
                            can settle smoothly when activity begins.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-[24px] bg-white px-5 py-5 text-slate-950 shadow-[0_10px_24px_rgba(15,23,42,0.08)]">
                      <div className="flex items-start gap-4">
                        <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-100 text-rose-500">
                          <Headphones className="h-5 w-5" />
                        </div>

                        <div>
                          <p className="text-base font-semibold tracking-[-0.02em]">
                            Seller support
                          </p>
                          <p className="mt-1 text-sm leading-6 text-slate-600">
                            Get help with listings, delivery steps, and payouts
                            through a cleaner support flow for sellers.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid gap-5 border-t border-slate-200 bg-white px-6 py-6 md:px-8 md:py-8 lg:grid-cols-3">
                <MetricCard label="Active listings" value="0" />
                <MetricCard label="Completed sales" value="0" />
                <MetricCard label="Available balance" value="$0" />
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <PanelCard
                title="Recent sales activity"
                description="Your latest sales events and updates will appear here."
              >
                <EmptyState
                  title="No sales activity"
                  text="You have not completed any ticket sales yet."
                />
              </PanelCard>

              <PanelCard
                title="Seller payouts"
                description="Track payout timing, status, and payout preferences."
              >
                <EmptyState
                  title="No payouts available"
                  text="Payout activity will appear here after completed sales."
                />
              </PanelCard>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function MetricCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-5 py-5">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
        {value}
      </p>
    </div>
  );
}

function PanelCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_14px_36px_rgba(15,23,42,0.05)]">
      <h3 className="text-xl font-semibold tracking-[-0.03em] text-slate-950">
        {title}
      </h3>
      <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
      <div className="mt-5">{children}</div>
    </div>
  );
}

function EmptyState({
  title,
  text,
}: {
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-[22px] border border-dashed border-slate-200 bg-slate-50 px-5 py-8 text-center">
      <p className="text-sm font-semibold text-slate-950">{title}</p>
      <p className="mt-2 text-sm leading-6 text-slate-500">{text}</p>
    </div>
  );
}