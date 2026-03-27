"use client";

import { AdminShell } from "@/components/admin/admin-shell";
import {
  AdminMetricCard,
  AdminPanelCard,
  AdminSimpleNotice,
} from "@/components/admin/admin-ui";

export function AdminAnalyticsPage() {
  return (
    <AdminShell
      activeSection="analytics"
      title="Analytics"
      description="Review platform growth, conversion trends, engagement patterns, and performance signals across the ecosystem."
    >
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard label="Monthly active users" value="128k" delta="+10.2%" />
        <AdminMetricCard label="Conversion rate" value="4.8%" delta="+0.7%" />
        <AdminMetricCard label="Avg. order value" value="$67" delta="+3.4%" />
        <AdminMetricCard label="Repeat buyers" value="21.3%" delta="+1.8%" />
      </div>

      <div className="grid gap-6 2xl:grid-cols-[1.2fr_0.8fr]">
        <AdminPanelCard
          title="Performance overview"
          description="Top-level platform analytics for traffic, conversion, and commercial performance."
        >
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-5 py-5">
              <p className="text-sm font-medium text-slate-500">Traffic growth</p>
              <p className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
                +18.4%
              </p>
            </div>

            <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-5 py-5">
              <p className="text-sm font-medium text-slate-500">Organizer revenue growth</p>
              <p className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
                +12.1%
              </p>
            </div>

            <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-5 py-5">
              <p className="text-sm font-medium text-slate-500">Checkout completion</p>
              <p className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
                92.6%
              </p>
            </div>
          </div>
        </AdminPanelCard>

        <AdminPanelCard
          title="Insights"
          description="Key notes from current platform behavior."
        >
          <div className="space-y-3">
            <AdminSimpleNotice
              title="Traffic quality"
              text="Search-driven traffic is converting at a higher rate than social traffic this week."
            />
            <AdminSimpleNotice
              title="High-performing category"
              text="Sports events are currently producing the highest order volume."
            />
            <AdminSimpleNotice
              title="Retention trend"
              text="Repeat buyer activity is improving steadily month over month."
            />
          </div>
        </AdminPanelCard>
      </div>
    </AdminShell>
  );
}