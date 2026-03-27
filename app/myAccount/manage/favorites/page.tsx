import { AccountDashboardShell } from "@/components/account/account-dashboard-shell";
import { FavoritesSectionContent } from "@/components/account/section-contents";

export default function FavoritesPage() {
  return (
    <AccountDashboardShell activeSection="favorites">
      <FavoritesSectionContent />
    </AccountDashboardShell>
  );
}