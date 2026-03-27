import {
  Heart,
  LayoutDashboard,
  ReceiptText,
  Settings2,
  Shield,
  Ticket,
  Users,
  WalletCards,
} from "lucide-react";

export type AccountSectionKey =
  | "overview"
  | "orders"
  | "favorites"
  | "sales"
  | "wallet"
  | "security"
  | "account"
  | "workspace";

export const accountNavItems: Array<{
  key: AccountSectionKey;
  label: string;
  description: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    key: "overview",
    label: "Overview",
    description: "Your account summary and quick actions",
    href: "/myAccount/manage",
    icon: LayoutDashboard,
  },
  {
    key: "orders",
    label: "Orders",
    description: "Track purchases and bookings",
    href: "/myAccount/manage/orders",
    icon: ReceiptText,
  },
  {
    key: "favorites",
    label: "Favorites",
    description: "Saved events and creators",
    href: "/myAccount/manage/favorites",
    icon: Heart,
  },
  {
    key: "sales",
    label: "Sales",
    description: "Listings and sales performance",
    href: "/myAccount/manage/sales",
    icon: Ticket,
  },
  {
    key: "wallet",
    label: "Wallet",
    description: "Credits, payouts, and balances",
    href: "/myAccount/manage/wallet",
    icon: WalletCards,
  },
  {
    key: "security",
    label: "Security",
    description: "Password and account protection",
    href: "/myAccount/manage/security",
    icon: Shield,
  },
  {
    key: "account",
    label: "Account",
    description: "Profile and preferences",
    href: "/myAccount/manage/account",
    icon: Settings2,
  },
  {
    key: "workspace",
    label: "Workspace",
    description: "Organizer team and workspace settings",
    href: "/myAccount/manage/workspace",
    icon: Users,
  },
];