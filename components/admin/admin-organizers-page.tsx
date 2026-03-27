"use client";

import { AdminShell } from "@/components/admin/admin-shell";
import {
  AdminDataTable,
  AdminMetricCard,
  AdminPanelCard,
} from "@/components/admin/admin-ui";

export function AdminOrganizersPage() {
  return (
    <AdminShell
      activeSection="organizers"
      title="Organizers"
      description="Manage organizer onboarding, approvals, performance, and platform participation."
    >
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard label="Active organizers" value="1,284" delta="+4.2%" />
        <AdminMetricCard label="Pending approvals" value="9" delta="-2.0%" />
        <AdminMetricCard label="Top organizers" value="143" delta="+3.1%" />
        <AdminMetricCard label="Disabled accounts" value="7" delta="+0.0%" />
      </div>

      <AdminPanelCard
        title="Organizer queue"
        description="Recent organizer records and approval status."
      >
        <AdminDataTable
          columns={["Organizer", "Owner", "Status", "Events", "Revenue"]}
          rows={[
            ["Skyline Live", "Amanda Lee", "Approved", "12", "$24,500"],
            ["Pulse Arena", "David Chen", "Pending", "3", "$2,900"],
            ["North Stage", "Ella Brown", "Approved", "8", "$11,400"],
            ["Urban Nights", "Frank Cole", "Review", "5", "$6,200"],
          ]}
        />
      </AdminPanelCard>
    </AdminShell>
  );
}