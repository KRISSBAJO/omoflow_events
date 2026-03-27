import { AccountDashboardShell } from "@/components/account/account-dashboard-shell";
import { SalesSectionContent } from "@/components/account/section-contents";

export default function SalesPage() {
  return (
    <AccountDashboardShell activeSection="sales">
      <SalesSectionContent />
    </AccountDashboardShell>
  );
}