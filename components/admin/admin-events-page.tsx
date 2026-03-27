"use client";

import { AdminShell } from "@/components/admin/admin-shell";
import {
  AdminDataTable,
  AdminMetricCard,
  AdminPanelCard,
} from "@/components/admin/admin-ui";

export function AdminEventsPage() {
  return (
    <AdminShell
      activeSection="events"
      title="Events"
      description="Monitor listings, approvals, flagged content, and publishing activity across the platform."
    >
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard label="Published events" value="8,462" delta="+5.8%" />
        <AdminMetricCard label="Pending review" value="21" delta="-1.5%" />
        <AdminMetricCard label="Flagged events" value="6" delta="-3.1%" />
        <AdminMetricCard label="Draft events" value="312" delta="+2.4%" />
      </div>

      <AdminPanelCard
        title="Event moderation"
        description="Recent event records and publishing status."
      >
        <AdminDataTable
          columns={["Event", "Organizer", "Status", "Category", "Sales"]}
          rows={[
            ["Summer Lights Festival", "Skyline Live", "Published", "Festival", "$18,200"],
            ["Arena Night Live", "Pulse Arena", "Pending", "Concert", "$0"],
            ["City Derby Finals", "North Stage", "Published", "Sports", "$34,400"],
            ["Comedy After Dark", "Urban Nights", "Flagged", "Comedy", "$1,800"],
          ]}
        />
      </AdminPanelCard>
    </AdminShell>
  );
}