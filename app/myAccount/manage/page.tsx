
// C:\Users\kriss\omoflow-events-landing\app\myAccount\manage\page.tsx
import { AccountDashboardShell } from "@/components/account/account-dashboard-shell";
import { OverviewSectionContent } from "@/components/account/section-contents";

export default function MyAccountManagePage() {
  return (
    <AccountDashboardShell activeSection="overview">
      <OverviewSectionContent />
    </AccountDashboardShell>
  );
}