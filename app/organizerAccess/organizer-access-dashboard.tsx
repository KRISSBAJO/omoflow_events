"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  ChevronRight,
  CreditCard,
  FolderKanban,
  Globe2,
  Home,
  Megaphone,
  MoreHorizontal,
  Plus,
  Receipt,
  Settings,
  Sparkles,
  Ticket,
  Users,
} from "lucide-react";

const BRAND = {
  primary: "#6D28FF",
  primaryDark: "#5B21D9",
  primarySoft: "#F4EEFF",
  borderSoft: "#E9DFFF",
};

const organizerNav = [
  { id: "home", label: "Home", href: "/organizerAccess", icon: Home, active: true },
  { id: "events", label: "Events", href: "/organizerAccess/events", icon: CalendarDays },
  { id: "orders", label: "Orders", href: "/organizerAccess/orders", icon: Receipt },
  { id: "payouts", label: "Payouts", href: "/organizerAccess/payouts", icon: CreditCard },
  { id: "analytics", label: "Analytics", href: "/organizerAccess/analytics", icon: BarChart3 },
  { id: "marketing", label: "Marketing", href: "/organizerAccess/marketing", icon: Megaphone },
  { id: "audience", label: "Audience", href: "/organizerAccess/audience", icon: Users },
  { id: "company", label: "Company", href: "/organizerAccess/company", icon: Settings },
];

const featureCards = [
  {
    id: "tracking-links",
    title: "Tracking Links",
    description:
      "Create campaign-specific links to measure traffic, conversions, and revenue with more clarity.",
    icon: Globe2,
    action: "Open tools",
    tone: "purple",
  },
  {
    id: "audience-growth",
    title: "Audience Growth",
    description:
      "Grow your contact base with smarter capture flows and more targeted event communication.",
    icon: Users,
    action: "View audience",
    tone: "blue",
  },
  {
    id: "marketing-automation",
    title: "Marketing Automation",
    description:
      "Launch email and promotional flows that keep your audience engaged before and after each event.",
    icon: Megaphone,
    action: "Create campaign",
    tone: "pink",
  },
  {
    id: "addons",
    title: "Add-ons & Upsells",
    description:
      "Organize extras, premium bundles, and event upgrades to increase average order value.",
    icon: FolderKanban,
    action: "Configure",
    tone: "violet",
  },
];

const quickAccess = [
  "FAQ",
  "Book a demo",
  "Contact support",
  "Launch a campaign",
  "Segment your contacts",
  "Set up your team",
];

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function OrganizerAccessDashboard() {
  return (
    <section className="min-h-screen bg-[#F8F8FC]">
      <div className="border-b border-slate-200 bg-white/92 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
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
                Organizer
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              className="hidden rounded-full px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:text-slate-950 md:inline-flex"
            >
              View public profile
            </button>

            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(109,40,255,0.22)] transition hover:bg-[#5B21D9]"
              style={{ backgroundColor: BRAND.primary }}
            >
              <Plus className="h-4 w-4" />
              Create Event
            </button>

            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50"
              aria-label="More options"
            >
              <MoreHorizontal className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)]">
          {/* Full-height sidebar */}
          <aside className="rounded-[30px] border border-slate-200 bg-white p-4 shadow-[0_14px_36px_rgba(15,23,42,0.05)] xl:sticky xl:top-[96px] xl:h-[calc(100vh-128px)]">
            <div className="flex h-full flex-col">
              <div className="mb-6 flex items-center gap-3 px-2 pt-2">
                <div
                  className="inline-flex h-11 w-11 items-center justify-center rounded-2xl"
                  style={{ backgroundColor: BRAND.primarySoft, color: BRAND.primary }}
                >
                  <Sparkles className="h-5 w-5" />
                </div>

                <div>
                  <p className="text-sm font-semibold tracking-[-0.02em] text-slate-950">
                    Organizer Space
                  </p>
                  <p className="text-xs text-slate-500">Events, growth, and operations</p>
                </div>
              </div>

              <div className="space-y-1">
                {organizerNav.map((item) => {
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      className={cx(
                        "flex items-center gap-3 rounded-2xl px-4 py-3 transition",
                        item.active
                          ? "text-slate-950"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                      )}
                      style={item.active ? { backgroundColor: BRAND.primarySoft } : undefined}
                    >
                      <span
                        className="inline-flex h-10 w-10 items-center justify-center rounded-2xl"
                        style={{
                          backgroundColor: item.active ? "#FFFFFF" : "#F8FAFC",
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
                  <p className="text-sm font-semibold text-slate-950">New Organizer</p>
                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    Build, launch, and manage your event business from one dashboard.
                  </p>
                </div>
              </div>
            </div>
          </aside>

          {/* Main */}
          <div className="space-y-6">
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
                <Link href="/" className="transition hover:text-slate-900">
                  Home
                </Link>
                <ChevronRight className="h-4 w-4" />
                <span className="font-medium text-slate-900">Organizer Platform</span>
              </div>

              <h1 className="text-3xl font-semibold tracking-[-0.045em] text-slate-950 md:text-4xl">
                Welcome back
              </h1>

              <p className="max-w-3xl text-sm leading-7 text-slate-600 md:text-base">
                Manage events, track growth, engage audiences, and run a modern organizer workflow from one sleek control center.
              </p>
            </div>

            {/* Better top area */}
            <div className="grid gap-6 2xl:grid-cols-[1.25fr_0.75fr]">
              <div className="overflow-hidden rounded-[32px] border border-slate-200 bg-white p-6 shadow-[0_16px_40px_rgba(15,23,42,0.05)] md:p-7">
                <div className="flex flex-col gap-6">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <p
                        className="text-xs font-semibold uppercase tracking-[0.18em]"
                        style={{ color: BRAND.primary }}
                      >
                        Setup progress
                      </p>
                      <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950 md:text-[2rem]">
                        Next steps based on your organizer profile
                      </h2>
                      <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500">
                        Complete a few key setup actions to strengthen publishing, audience capture, and event operations.
                      </p>
                    </div>

                    <div className="inline-flex rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-600">
                      33% completed
                    </div>
                  </div>

                  <div>
                    <div className="mb-3 flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-700">Organizer onboarding</span>
                      <span className="text-slate-500">2 of 6 tasks complete</span>
                    </div>

                    <div className="h-3 rounded-full bg-slate-100">
                      <div
                        className="h-3 rounded-full"
                        style={{
                          width: "33%",
                          background: "linear-gradient(90deg, #6D28FF 0%, #8B5CFF 100%)",
                        }}
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <MiniTaskCard
                      title="Complete profile"
                      text="Add organizer details and brand identity."
                    />
                    <MiniTaskCard
                      title="Publish first event"
                      text="Create and launch your first public listing."
                    />
                    <MiniTaskCard
                      title="Connect payouts"
                      text="Set your payout method for future sales."
                    />
                  </div>
                </div>
              </div>

              <div className="overflow-hidden rounded-[32px] border border-slate-200 bg-white p-6 shadow-[0_16px_40px_rgba(15,23,42,0.05)] md:p-7">
                <div className="flex flex-col items-center text-center">
                  <div className="flex h-24 w-24 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                    <Plus className="h-10 w-10" />
                  </div>

                  <h3 className="mt-5 text-2xl font-semibold tracking-[-0.04em] text-slate-950">
                    New Organizer
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Start building your public organizer identity and event footprint.
                  </p>
                </div>

                <div className="mt-6 grid grid-cols-3 gap-3">
                  <StatMini label="Events" value="1" />
                  <StatMini label="Contacts" value="1" />
                  <StatMini label="Followers" value="0" />
                </div>

                <button
                  type="button"
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:text-[#6D28FF]"
                >
                  View organizer profile
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Main content + side resources */}
            <div className="grid gap-6 2xl:grid-cols-[1.2fr_0.8fr]">
              <div className="space-y-6">
                <div className="overflow-hidden rounded-[32px] border border-slate-200 bg-white p-6 shadow-[0_16px_40px_rgba(15,23,42,0.05)] md:p-7">
                  <div className="mb-6">
                    <p className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-400">
                      Explore features
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
                      Tools designed for modern event growth
                    </h2>
                  </div>

                  <div className="grid gap-5 md:grid-cols-2">
                    {featureCards.map((card) => {
                      const Icon = card.icon;
                      return (
                        <div
                          key={card.id}
                          className="rounded-[26px] border border-slate-200 bg-slate-50 p-5 transition hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(15,23,42,0.06)]"
                        >
                          <span
                            className="inline-flex h-12 w-12 items-center justify-center rounded-2xl"
                            style={{
                              backgroundColor:
                                card.tone === "purple"
                                  ? "#F4EEFF"
                                  : card.tone === "blue"
                                  ? "#EEF4FF"
                                  : card.tone === "pink"
                                  ? "#FFF0F7"
                                  : "#F3EEFF",
                              color:
                                card.tone === "purple"
                                  ? "#6D28FF"
                                  : card.tone === "blue"
                                  ? "#3B82F6"
                                  : card.tone === "pink"
                                  ? "#EC4899"
                                  : "#7C3AED",
                            }}
                          >
                            <Icon className="h-5 w-5" />
                          </span>

                          <h3 className="mt-5 text-xl font-semibold tracking-[-0.03em] text-slate-950">
                            {card.title}
                          </h3>

                          <p className="mt-2 text-sm leading-7 text-slate-600">
                            {card.description}
                          </p>

                          <button
                            type="button"
                            className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:text-[#6D28FF]"
                          >
                            {card.action}
                            <ArrowUpRight className="h-4 w-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="overflow-hidden rounded-[32px] border border-slate-200 bg-white p-6 shadow-[0_16px_40px_rgba(15,23,42,0.05)] md:p-7">
                  <p className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-400">
                    Resources for you
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
                    Grow faster with better event operations
                  </h2>

                  <div className="mt-6 grid gap-5 lg:grid-cols-3">
                    <ResourceCard
                      title="Create add-ons for your events"
                      description="Bundle upgrades, extras, and premium options to increase order value."
                    />
                    <ResourceCard
                      title="Improve conversion with cleaner event pages"
                      description="Refine imagery, descriptions, and event details for stronger ticket demand."
                    />
                    <ResourceCard
                      title="Build your organizer team"
                      description="Invite admins, marketers, and operators to manage everything together."
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="overflow-hidden rounded-[32px] border border-slate-200 bg-white p-6 shadow-[0_16px_40px_rgba(15,23,42,0.05)] md:p-7">
                  <p className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-400">
                    Quick access
                  </p>
                  <h3 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
                    Resources and support
                  </h3>

                  <div className="mt-5 divide-y divide-slate-100">
                    {quickAccess.map((item) => (
                      <button
                        key={item}
                        type="button"
                        className="flex w-full items-center justify-between gap-3 py-4 text-left transition hover:text-[#6D28FF]"
                      >
                        <span>
                          <span className="block text-base font-semibold text-slate-950">
                            {item}
                          </span>
                          <span className="mt-1 block text-sm text-slate-500">
                            Open resource
                          </span>
                        </span>

                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-50 text-slate-500">
                          <ArrowUpRight className="h-4.5 w-4.5" />
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-hidden rounded-[32px] border border-slate-200 bg-white p-6 shadow-[0_16px_40px_rgba(15,23,42,0.05)] md:p-7">
                  <p className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-400">
                    Performance snapshot
                  </p>
                  <h3 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
                    Current organizer metrics
                  </h3>

                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <MetricCard label="Published events" value="1" />
                    <MetricCard label="Total orders" value="0" />
                    <MetricCard label="Gross sales" value="$0" />
                    <MetricCard label="Audience growth" value="+0" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function MiniTaskCard({
  title,
  text,
}: {
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4">
      <p className="text-sm font-semibold text-slate-950">{title}</p>
      <p className="mt-1 text-sm leading-6 text-slate-500">{text}</p>
    </div>
  );
}

function StatMini({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[20px] bg-slate-50 px-4 py-4 text-center">
      <p className="text-xl font-semibold tracking-[-0.03em] text-slate-950">{value}</p>
      <p className="mt-1 text-sm text-slate-500">{label}</p>
    </div>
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

function ResourceCard({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-5 transition hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(15,23,42,0.06)]">
      <p className="text-lg font-semibold tracking-[-0.03em] text-slate-950">{title}</p>
      <p className="mt-2 text-sm leading-7 text-slate-600">{description}</p>
      <button
        type="button"
        className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:text-[#6D28FF]"
      >
        Learn more
        <ArrowUpRight className="h-4 w-4" />
      </button>
    </div>
  );
}