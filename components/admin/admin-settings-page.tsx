"use client";

import { AdminShell } from "@/components/admin/admin-shell";
import {
  AdminMetricCard,
  AdminPanelCard,
} from "@/components/admin/admin-ui";

export function AdminSettingsPage() {
  return (
    <AdminShell
      activeSection="settings"
      title="Platform Settings"
      description="Manage global configuration, operational defaults, financial rules, and platform-wide preferences."
    >
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard label="Active regions" value="12" />
        <AdminMetricCard label="Currencies enabled" value="4" />
        <AdminMetricCard label="Fee profiles" value="3" />
        <AdminMetricCard label="Notification templates" value="18" />
      </div>

      <div className="grid gap-6 2xl:grid-cols-[1.05fr_0.95fr]">
        <AdminPanelCard
          title="Global configuration"
          description="Top-level settings that affect platform behavior."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <SettingCard
              title="Regional settings"
              text="Manage countries, currencies, tax handling, and operational region rules."
            />
            <SettingCard
              title="Fees & platform earnings"
              text="Configure service fees, payout deductions, and earnings structure."
            />
            <SettingCard
              title="Notifications"
              text="Adjust system messaging, alerts, and email template behavior."
            />
            <SettingCard
              title="Publishing defaults"
              text="Define moderation, event approval, and organizer publishing policies."
            />
          </div>
        </AdminPanelCard>

        <AdminPanelCard
          title="Configuration notes"
          description="Important considerations for platform-wide updates."
        >
          <div className="space-y-3">
            <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-5 py-5">
              <p className="text-base font-semibold text-slate-950">Change control</p>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Review business impact before applying financial or moderation rule changes.
              </p>
            </div>

            <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-5 py-5">
              <p className="text-base font-semibold text-slate-950">Template consistency</p>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Keep communication templates aligned across transactional and marketing flows.
              </p>
            </div>

            <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-5 py-5">
              <p className="text-base font-semibold text-slate-950">Policy governance</p>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Ensure platform defaults remain consistent with risk, trust, and compliance rules.
              </p>
            </div>
          </div>
        </AdminPanelCard>
      </div>
    </AdminShell>
  );
}

function SettingCard({
  title,
  text,
}: {
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-5 py-5">
      <p className="text-base font-semibold text-slate-950">{title}</p>
      <p className="mt-2 text-sm leading-6 text-slate-500">{text}</p>
    </div>
  );
}