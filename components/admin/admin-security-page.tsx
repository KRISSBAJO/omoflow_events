"use client";

import { AdminShell } from "@/components/admin/admin-shell";
import {
  AdminMetricCard,
  AdminPanelCard,
  AdminSimpleNotice,
} from "@/components/admin/admin-ui";

export function AdminSecurityPage() {
  return (
    <AdminShell
      activeSection="security"
      title="Security"
      description="Manage platform protection, access reviews, suspicious activity, and administrative security controls."
    >
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard label="Blocked attempts" value="148" delta="-6.2%" />
        <AdminMetricCard label="Open security cases" value="3" delta="+0.0%" />
        <AdminMetricCard label="Role changes today" value="5" delta="+2.1%" />
        <AdminMetricCard label="2FA adoption" value="78%" delta="+4.5%" />
      </div>

      <div className="grid gap-6 2xl:grid-cols-[1.05fr_0.95fr]">
        <AdminPanelCard
          title="Security events"
          description="Current protection, access, and exception monitoring."
        >
          <div className="space-y-3">
            <AdminSimpleNotice
              title="Access reviews"
              text="Two elevated access roles were updated in the last 24 hours."
            />
            <AdminSimpleNotice
              title="Suspicious activity"
              text="One payment-linked fraud signal requires manual investigation."
            />
            <AdminSimpleNotice
              title="Authentication health"
              text="Login protection remains stable with no major degradation detected."
            />
            <AdminSimpleNotice
              title="Policy checks"
              text="Scheduled compliance and audit checks completed successfully."
            />
          </div>
        </AdminPanelCard>

        <AdminPanelCard
          title="Recommended actions"
          description="Suggested next steps for keeping platform security strong."
        >
          <div className="grid gap-4">
            <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-5 py-5">
              <p className="text-base font-semibold text-slate-950">Review elevated roles</p>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Confirm recent access changes and verify that role updates were intentional.
              </p>
            </div>

            <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-5 py-5">
              <p className="text-base font-semibold text-slate-950">Strengthen organizer protection</p>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Encourage stronger authentication for high-volume organizer accounts.
              </p>
            </div>

            <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-5 py-5">
              <p className="text-base font-semibold text-slate-950">Investigate fraud alert</p>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Review the flagged transaction pattern before payout release.
              </p>
            </div>
          </div>
        </AdminPanelCard>
      </div>
    </AdminShell>
  );
}