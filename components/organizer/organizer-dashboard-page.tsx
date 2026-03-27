"use client";

import { OrganizerShell } from "@/components/organizer/organizer-shell";
import {
  OrganizerMetricCard,
  OrganizerPanelCard,
  OrganizerSimpleNotice,
} from "@/components/organizer/organizer-ui";

export function OrganizerDashboardPage() {
  return (
    <OrganizerShell
      activeSection="home"
      title="Welcome back"
      description="Manage events, track growth, engage audiences, and run a modern organizer workflow from one sleek control center."
    >
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <OrganizerMetricCard label="Published events" value="1" />
        <OrganizerMetricCard label="Total orders" value="0" />
        <OrganizerMetricCard label="Gross sales" value="$0" />
        <OrganizerMetricCard label="Audience growth" value="+0" />
      </div>

      <div className="grid gap-6 2xl:grid-cols-[1.1fr_0.9fr]">
        <OrganizerPanelCard
          title="Setup progress"
          description="Complete key actions to strengthen publishing and payouts."
        >
          <div className="space-y-3">
            <OrganizerSimpleNotice
              title="Complete profile"
              text="Add organizer details and brand identity."
            />
            <OrganizerSimpleNotice
              title="Publish first event"
              text="Create and launch your first public listing."
            />
            <OrganizerSimpleNotice
              title="Connect payouts"
              text="Set your payout method for future sales."
            />
          </div>
        </OrganizerPanelCard>

        <OrganizerPanelCard
          title="Quick overview"
          description="Current organizer state and activity."
        >
          <div className="space-y-3">
            <OrganizerSimpleNotice
              title="Profile status"
              text="Your organizer profile is active and ready for setup."
            />
            <OrganizerSimpleNotice
              title="Audience"
              text="No audience growth has been recorded yet."
            />
            <OrganizerSimpleNotice
              title="Sales"
              text="No ticket sales have been recorded yet."
            />
          </div>
        </OrganizerPanelCard>
      </div>
    </OrganizerShell>
  );
}