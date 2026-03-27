"use client";

import { OrganizerShell } from "@/components/organizer/organizer-shell";
import {
  OrganizerDataTable,
  OrganizerMetricCard,
  OrganizerPanelCard,
  OrganizerSimpleNotice,
} from "@/components/organizer/organizer-ui";

export function OrganizerPayoutsPage() {
  return (
    <OrganizerShell
      activeSection="payouts"
      title="Payouts"
      description="Track payout status, settlement activity, and upcoming disbursements."
    >
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <OrganizerMetricCard label="Available balance" value="$0" />
        <OrganizerMetricCard label="Pending payouts" value="$0" />
        <OrganizerMetricCard label="Completed payouts" value="$0" />
        <OrganizerMetricCard label="Failed payouts" value="0" />
      </div>

      <div className="grid gap-6 2xl:grid-cols-[1.05fr_0.95fr]">
        <OrganizerPanelCard
          title="Payout history"
          description="Recent payout requests and settlement status."
        >
          <OrganizerDataTable
            columns={["Request", "Amount", "Status", "Date"]}
            rows={[
              ["No payouts yet", "$0", "-", "-"],
            ]}
          />
        </OrganizerPanelCard>

        <OrganizerPanelCard
          title="Payout guidance"
          description="Keep your payout setup ready for future sales."
        >
          <div className="space-y-3">
            <OrganizerSimpleNotice
              title="Connect payout method"
              text="Add a bank account or payout option before ticket sales begin."
            />
            <OrganizerSimpleNotice
              title="Review tax details"
              text="Keep your organizer payout information current and accurate."
            />
          </div>
        </OrganizerPanelCard>
      </div>
    </OrganizerShell>
  );
}