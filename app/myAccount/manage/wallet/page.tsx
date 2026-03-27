import { AccountDashboardShell } from "@/components/account/account-dashboard-shell";
import { WalletSectionContent } from "@/components/account/section-contents";

export default function WalletPage() {
  return (
    <AccountDashboardShell activeSection="wallet">
      <WalletSectionContent />
    </AccountDashboardShell>
  );
}