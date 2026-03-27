"use client";

import { AdminShell } from "@/components/admin/admin-shell";
import {
  AdminDataTable,
  AdminMetricCard,
  AdminPanelCard,
  AdminSimpleNotice,
} from "@/components/admin/admin-ui";

export function AdminOrdersPage() {
  return (
    <AdminShell
      activeSection="orders"
      title="Orders"
      description="Track order flow, fulfillment health, payment outcomes, and customer transaction activity across the platform."
    >
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard label="Orders today" value="1,248" delta="+9.1%" />
        <AdminMetricCard label="Gross sales" value="$84,220" delta="+12.6%" />
        <AdminMetricCard label="Refund requests" value="14" delta="-2.3%" />
        <AdminMetricCard label="Failed payments" value="6" delta="-1.1%" />
      </div>

      <div className="grid gap-6 2xl:grid-cols-[1.15fr_0.85fr]">
        <AdminPanelCard
          title="Recent orders"
          description="Latest transactions and fulfillment activity."
        >
          <AdminDataTable
            columns={["Order ID", "Customer", "Event", "Amount", "Status"]}
            rows={[
              ["ORD-10482", "Sarah Kent", "Summer Lights Festival", "$240", "Completed"],
              ["ORD-10481", "James Walter", "Arena Night Live", "$110", "Processing"],
              ["ORD-10480", "Ella Brown", "City Derby Finals", "$325", "Completed"],
              ["ORD-10479", "David Chen", "Comedy After Dark", "$78", "Refund Requested"],
            ]}
          />
        </AdminPanelCard>

        <AdminPanelCard
          title="Order signals"
          description="Operational notes and customer payment health."
        >
          <div className="space-y-3">
            <AdminSimpleNotice
              title="Payment reliability"
              text="Failed payments remain low and stable across the last 24 hours."
            />
            <AdminSimpleNotice
              title="Refund pressure"
              text="Refund requests are concentrated in two recent event listings."
            />
            <AdminSimpleNotice
              title="Fulfillment flow"
              text="Most completed orders are clearing delivery checks successfully."
            />
          </div>
        </AdminPanelCard>
      </div>
    </AdminShell>
  );
}