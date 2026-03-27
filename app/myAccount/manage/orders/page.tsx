import { AccountDashboardShell } from "@/components/account/account-dashboard-shell";
import { AccountOrdersPage } from "@/components/account/account-orders-page";

export default function OrdersPage() {
  return (
    <AccountDashboardShell activeSection="orders">
      <AccountOrdersPage />
    </AccountDashboardShell>
  );
}
