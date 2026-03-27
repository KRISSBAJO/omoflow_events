"use client";

import {
  AlertTriangle,
  ArrowUpRight,
  Building2,
  ShieldCheck,
  Ticket,
  UserCog,
} from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import {
  AdminMetricCard,
  AdminPanelCard,
  AdminSimpleNotice,
} from "@/components/admin/admin-ui";

const quickActions = [
  {
    id: "new-admin",
    title: "Invite admin",
    description: "Add platform managers, reviewers, and support operators.",
    icon: UserCog,
  },
  {
    id: "review-organizers",
    title: "Review organizers",
    description: "Approve or inspect organizer accounts and platform access.",
    icon: Building2,
  },
  {
    id: "moderate-events",
    title: "Moderate events",
    description: "Review listings, flags, and quality issues across the platform.",
    icon: Ticket,
  },
  {
    id: "platform-alerts",
    title: "Check alerts",
    description: "Resolve operational warnings and platform-wide notifications.",
    icon: AlertTriangle,
  },
];

export function AdminDashboard() {
  return (
    <AdminShell
      activeSection="overview"
      title="Platform overview"
      description="Manage users, organizers, events, payouts, security, and platform-wide operations from one clean control center."
    >
      <div className="grid gap-6 2xl:grid-cols-[1.2fr_0.8fr]">
        <AdminPanelCard
          title="Executive snapshot"
          description="Core platform metrics at a glance."
        >
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <AdminMetricCard label="Total users" value="42,184" delta="+8.4%" />
            <AdminMetricCard label="Active organizers" value="1,284" delta="+4.2%" />
            <AdminMetricCard label="Gross volume" value="$284k" delta="+12.8%" />
            <AdminMetricCard label="Flagged items" value="18" delta="-3.1%" />
          </div>
        </AdminPanelCard>

        <AdminPanelCard
          title="System health"
          description="Current service status and operational signals."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminMetricCard label="Platform uptime" value="99.98%" />
            <AdminMetricCard label="Open incidents" value="2" />
            <AdminMetricCard label="Pending reviews" value="18" />
            <AdminMetricCard label="Failed payouts" value="1" />
          </div>
        </AdminPanelCard>
      </div>

      <div className="grid gap-6 2xl:grid-cols-[1.15fr_0.85fr]">
        <AdminPanelCard
          title="Quick actions"
          description="High-priority admin workflows."
        >
          <div className="grid gap-5 md:grid-cols-2">
            {quickActions.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.id}
                  className="rounded-[26px] border border-slate-200 bg-slate-50 p-5 transition hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(15,23,42,0.06)]"
                >
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F4EEFF] text-[#6D28FF]">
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
                    Open
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </AdminPanelCard>

        <AdminPanelCard
          title="Recent activity"
          description="Latest operational updates."
        >
          <div className="space-y-3">
            <AdminSimpleNotice
              title="Organizer approved"
              text="Organizer profile approved for Skyline Live."
            />
            <AdminSimpleNotice
              title="Payout reviews"
              text="2 payout requests are waiting for review."
            />
            <AdminSimpleNotice
              title="User growth"
              text="12 new registrations were recorded in the last 24 hours."
            />
            <AdminSimpleNotice
              title="Moderation"
              text="One flagged event requires moderation review."
            />
          </div>
        </AdminPanelCard>
      </div>
    </AdminShell>
  );
}