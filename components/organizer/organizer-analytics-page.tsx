"use client";

import { OrganizerShell } from "@/components/organizer/organizer-shell";
import {
  OrganizerMetricCard,
  OrganizerPanelCard,
  OrganizerSimpleNotice,
} from "@/components/organizer/organizer-ui";

export function OrganizerAnalyticsPage() {
  return (
    <OrganizerShell
      activeSection="analytics"
      title="Analytics"
      description="Review traffic, conversion, audience engagement, and event performance signals."
    >
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <OrganizerMetricCard label="Page visits" value="124" delta="+0.0%" />
        <OrganizerMetricCard label="Conversion rate" value="0%" delta="+0.0%" />
        <OrganizerMetricCard label="Audience growth" value="+1" delta="+0.0%" />
        <OrganizerMetricCard label="Avg. order value" value="$0" delta="+0.0%" />
      </div>

      <div className="grid gap-6 2xl:grid-cols-[1.1fr_0.9fr]">
        <OrganizerPanelCard
          title="Performance overview"
          description="Current audience and event engagement signals."
        >
          <div className="space-y-3">
            <OrganizerSimpleNotice
              title="Traffic"
              text="Your public organizer presence is beginning to attract visits."
            />
            <OrganizerSimpleNotice
              title="Conversion"
              text="No completed event checkout activity has been recorded yet."
            />
            <OrganizerSimpleNotice
              title="Audience"
              text="Initial audience growth is low but active."
            />
          </div>
        </OrganizerPanelCard>

        <OrganizerPanelCard
          title="Recommended next steps"
          description="Improve organizer performance with stronger setup and promotion."
        >
          <div className="space-y-3">
            <OrganizerSimpleNotice
              title="Publish more events"
              text="A larger catalog improves discoverability and conversion opportunities."
            />
            <OrganizerSimpleNotice
              title="Improve event pages"
              text="Better imagery and structured event details can raise confidence."
            />
            <OrganizerSimpleNotice
              title="Launch audience campaigns"
              text="Use marketing and audience tools to drive more event demand."
            />
          </div>
        </OrganizerPanelCard>
      </div>
    </OrganizerShell>
  );
}