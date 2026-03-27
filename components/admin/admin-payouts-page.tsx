"use client";

import { AdminShell } from "@/components/admin/admin-shell";
import {
  AdminDataTable,
  AdminMetricCard,
  AdminPanelCard,
} from "@/components/admin/admin-ui";

export function AdminPayoutsPage() {
  return (
    <AdminShell
      activeSection="payouts"
      title="Payouts"
      description="Track payout requests, failed disbursements, and financial settlement workflows."
    >
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard label="Pending payouts" value="14" delta="+1.2%" />
        <AdminMetricCard label="Completed today" value="$38,420" delta="+7.9%" />
        <AdminMetricCard label="Failed payouts" value="1" delta="-50%" />
        <AdminMetricCard label="Processing volume" value="$112k" delta="+6.4%" />
      </div>

      <AdminPanelCard
        title="Payout review"
        description="Recent payout requests and settlement status."
      >
        <AdminDataTable
          columns={["Organizer", "Amount", "Status", "Requested", "Method"]}
          rows={[
            ["Skyline Live", "$4,200", "Pending", "2026-03-14", "Bank Transfer"],
            ["Pulse Arena", "$2,850", "Completed", "2026-03-13", "Bank Transfer"],
            ["North Stage", "$6,300", "Failed", "2026-03-12", "Bank Transfer"],
            ["Urban Nights", "$1,920", "Processing", "2026-03-12", "Bank Transfer"],
          ]}
        />
      </AdminPanelCard>
    </AdminShell>
  );
}