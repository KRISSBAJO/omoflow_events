import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bell,
  ChevronRight,
  CreditCard,
  Heart,
  LockKeyhole,
  ReceiptText,
  Search,
  Settings2,
  Shield,
  Ticket,
  UserRound,
  WalletCards,
} from "lucide-react";

export function OverviewSectionContent() {
  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Total Orders"
          value="0"
          helper="No completed purchases yet"
        />
        <MetricCard
          label="Favorites"
          value="0"
          helper="No saved events or creators"
        />
        <MetricCard
          label="Sales"
          value="0"
          helper="No active sales history"
        />
        <MetricCard
          label="Wallet Balance"
          value="$0.00"
          helper="No credits or payouts yet"
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <CardPanel
          title="Recent Activity"
          subtitle="Your most recent account actions and transactions will appear here."
        >
          <StructuredEmptyState
            icon={<ReceiptText className="h-5 w-5" />}
            title="No activity yet"
            description="Orders, favorites, payouts, and account updates will start showing here as soon as activity begins."
            actionLabel="Explore events"
            actionHref="/"
          />
        </CardPanel>

        <CardPanel
          title="Quick Actions"
          subtitle="Shortcuts to the things you’ll probably do most."
        >
          <div className="space-y-3">
            <ActionRow
              href="/myAccount/manage/orders"
              icon={<ReceiptText className="h-4.5 w-4.5" />}
              title="View orders"
              description="Track purchases and booking history"
            />
            <ActionRow
              href="/myAccount/manage/favorites"
              icon={<Heart className="h-4.5 w-4.5" />}
              title="Open favorites"
              description="See your saved events and creators"
            />
            <ActionRow
              href="/myAccount/manage/security"
              icon={<Shield className="h-4.5 w-4.5" />}
              title="Review security"
              description="Check password and account protection"
            />
            <ActionRow
              href="/myAccount/manage/account"
              icon={<Settings2 className="h-4.5 w-4.5" />}
              title="Update account"
              description="Manage profile and preferences"
            />
          </div>
        </CardPanel>
      </section>
    </div>
  );
}

export function OrdersSectionContent() {
  return (
    <div className="space-y-5">
      <Toolbar
        title="Order History"
        description="Track all purchases, bookings, and confirmations from one place."
      />

      <CardPanel
        title="Orders"
        subtitle="A complete list of your event purchases will appear here."
        noPadding
      >
        <TableShell
          columns={["Order", "Event", "Date", "Amount", "Status"]}
          emptyTitle="No orders yet"
          emptyDescription="When you purchase tickets or complete bookings, they’ll show up here in a structured order history."
          icon={<ReceiptText className="h-5 w-5" />}
        />
      </CardPanel>
    </div>
  );
}

export function FavoritesSectionContent() {
  return (
    <div className="space-y-5">
      <Toolbar
        title="Saved Items"
        description="Keep your favorite events and creators organized for quick access."
      />

      <CardPanel
        title="Favorites"
        subtitle="Your bookmarked items will show here as polished cards."
      >
        <GridEmptyState
          icon={<Heart className="h-5 w-5" />}
          title="No favorites saved"
          description="Start saving events or creators and they’ll appear here in a clean collection."
          actionLabel="Browse events"
          actionHref="/"
        />
      </CardPanel>
    </div>
  );
}

export function SalesSectionContent() {
  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-3">
        <MetricCard label="Tickets Listed" value="0" helper="No active listings" />
        <MetricCard label="Tickets Sold" value="0" helper="No completed sales" />
        <MetricCard label="Sales Revenue" value="$0.00" helper="No revenue recorded" />
      </section>

      <CardPanel
        title="Ticket Listings"
        subtitle="Your active and completed ticket sales will appear here."
        noPadding
      >
        <TableShell
          columns={["Listing", "Created", "Price", "Status", "Performance"]}
          emptyTitle="No sales activity"
          emptyDescription="Once you list or sell tickets, your sales records and listing performance will appear here."
          icon={<Ticket className="h-5 w-5" />}
        />
      </CardPanel>
    </div>
  );
}

export function WalletSectionContent() {
  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-3">
        <MetricCard label="Available Balance" value="$0.00" helper="Ready to use" />
        <MetricCard label="Pending Payouts" value="$0.00" helper="Awaiting release" />
        <MetricCard label="Credits" value="$0.00" helper="No promotional credits" />
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <CardPanel
          title="Wallet Summary"
          subtitle="Overview of your current financial activity."
        >
          <div className="space-y-3">
            <SummaryRow label="Available now" value="$0.00" />
            <SummaryRow label="Pending" value="$0.00" />
            <SummaryRow label="Credits" value="$0.00" />
            <SummaryRow label="Last payout" value="—" />
          </div>
        </CardPanel>

        <CardPanel
          title="Transactions"
          subtitle="All credits, payouts, and wallet movements will show here."
          noPadding
        >
          <TableShell
            columns={["Reference", "Type", "Date", "Amount", "Status"]}
            emptyTitle="No wallet transactions"
            emptyDescription="Credits, deductions, payouts, and wallet records will appear here once activity starts."
            icon={<WalletCards className="h-5 w-5" />}
          />
        </CardPanel>
      </section>
    </div>
  );
}

export function SecuritySectionContent() {
  return (
    <div className="space-y-6">
      <CardPanel
        title="Security Settings"
        subtitle="Keep your account protected with the right controls."
      >
        <div className="space-y-3">
          <SettingRow
            icon={<LockKeyhole className="h-5 w-5" />}
            title="Password"
            description="Last changed 32 days ago"
            actionLabel="Change"
          />
          <SettingRow
            icon={<Bell className="h-5 w-5" />}
            title="Login Alerts"
            description="Get notified about important sign-ins and account access"
            actionLabel="Manage"
          />
          <SettingRow
            icon={<CreditCard className="h-5 w-5" />}
            title="Payment Protection"
            description="Review saved payment methods and account risk settings"
            actionLabel="Review"
          />
        </div>
      </CardPanel>

      <CardPanel
        title="Protection Status"
        subtitle="A quick view of the current protection state of your account."
      >
        <div className="grid gap-4 md:grid-cols-3">
          <StatusTile label="Password" value="Active" tone="good" />
          <StatusTile label="Verification" value="Enabled" tone="good" />
          <StatusTile label="Alerts" value="Available" tone="neutral" />
        </div>
      </CardPanel>
    </div>
  );
}

export function AccountSectionContent() {
  return (
    <div className="space-y-6">
      <CardPanel
        title="Profile Settings"
        subtitle="Manage your core account details and preferences."
      >
        <div className="space-y-3">
          <SettingRow
            icon={<UserRound className="h-5 w-5" />}
            title="Profile Information"
            description="Update your name, email, phone number, and identity details"
            actionLabel="Edit"
          />
          <SettingRow
            icon={<Bell className="h-5 w-5" />}
            title="Notifications"
            description="Choose how you receive updates about orders, favorites, and account activity"
            actionLabel="Update"
          />
          <SettingRow
            icon={<Heart className="h-5 w-5" />}
            title="Preferences"
            description="Control personalization, browsing experience, and account behavior"
            actionLabel="Manage"
          />
        </div>
      </CardPanel>

      <CardPanel
        title="Account Overview"
        subtitle="A compact snapshot of your account setup."
      >
        <div className="grid gap-4 md:grid-cols-3">
          <StatusTile label="Profile" value="Incomplete" tone="neutral" />
          <StatusTile label="Notifications" value="Default" tone="neutral" />
          <StatusTile label="Preferences" value="Standard" tone="neutral" />
        </div>
      </CardPanel>
    </div>
  );
}

function Toolbar({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-[24px] border border-slate-200/80 bg-slate-50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-slate-950">{title}</h3>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-600 transition hover:text-slate-950"
        >
          <Search className="h-4 w-4" />
          Search
        </button>
      </div>
    </div>
  );
}

function CardPanel({
  title,
  subtitle,
  children,
  noPadding = false,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  noPadding?: boolean;
}) {
  return (
    <div className="overflow-hidden rounded-[26px] border border-slate-200/80 bg-white">
      <div className="border-b border-slate-100 px-5 py-4">
        <h3 className="text-sm font-semibold text-slate-950">{title}</h3>
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      </div>

      <div className={noPadding ? "" : "p-5"}>{children}</div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  helper,
}: {
  label: string;
  value: string;
  helper: string;
}) {
  return (
    <div className="rounded-[24px] border border-slate-200/80 bg-white px-5 py-5">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
        {label}
      </p>
      <p className="mt-3 text-[28px] font-semibold tracking-[-0.04em] text-slate-950">
        {value}
      </p>
      <p className="mt-2 text-sm text-slate-500">{helper}</p>
    </div>
  );
}

function StructuredEmptyState({
  icon,
  title,
  description,
  actionLabel,
  actionHref,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}) {
  return (
    <div className="rounded-[22px] border border-dashed border-slate-200 bg-slate-50 px-6 py-10">
      <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#6d28ff] shadow-sm">
        {icon}
      </div>
      <h4 className="mt-4 text-base font-semibold text-slate-950">{title}</h4>
      <p className="mt-2 max-w-lg text-sm leading-6 text-slate-500">
        {description}
      </p>

      {actionLabel && actionHref ? (
        <Link
          href={actionHref}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          {actionLabel}
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      ) : null}
    </div>
  );
}

function GridEmptyState({
  icon,
  title,
  description,
  actionLabel,
  actionHref,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <div className="rounded-[22px] border border-dashed border-slate-200 bg-slate-50 px-6 py-8 md:col-span-2 xl:col-span-3">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#6d28ff] shadow-sm">
          {icon}
        </div>
        <h4 className="mt-4 text-base font-semibold text-slate-950">{title}</h4>
        <p className="mt-2 max-w-lg text-sm leading-6 text-slate-500">
          {description}
        </p>

        {actionLabel && actionHref ? (
          <Link
            href={actionHref}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            {actionLabel}
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        ) : null}
      </div>
    </div>
  );
}

function TableShell({
  columns,
  emptyTitle,
  emptyDescription,
  icon,
}: {
  columns: string[];
  emptyTitle: string;
  emptyDescription: string;
  icon: ReactNode;
}) {
  return (
    <div>
      <div className="hidden grid-cols-5 border-b border-slate-100 bg-slate-50 px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400 md:grid">
        {columns.map((column) => (
          <div key={column}>{column}</div>
        ))}
      </div>

      <div className="px-5 py-10">
        <StructuredEmptyState
          icon={icon}
          title={emptyTitle}
          description={emptyDescription}
        />
      </div>
    </div>
  );
}

function ActionRow({
  href,
  icon,
  title,
  description,
}: {
  href: string;
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-4 rounded-[20px] border border-slate-200/80 bg-slate-50 px-4 py-4 transition hover:border-slate-300 hover:bg-slate-100"
    >
      <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#6d28ff] shadow-sm">
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-950">{title}</p>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>

      <ChevronRight className="h-4.5 w-4.5 text-slate-400" />
    </Link>
  );
}

function SettingRow({
  icon,
  title,
  description,
  actionLabel,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  actionLabel: string;
}) {
  return (
    <div className="flex items-start gap-4 rounded-[22px] border border-slate-200/80 bg-slate-50 px-4 py-4">
      <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#6d28ff] shadow-sm">
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-950">{title}</p>
        <p className="mt-1 text-sm leading-6 text-slate-500">{description}</p>
      </div>

      <button
        type="button"
        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-950"
      >
        {actionLabel}
      </button>
    </div>
  );
}

function SummaryRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-[18px] bg-slate-50 px-4 py-3">
      <span className="text-sm text-slate-500">{label}</span>
      <span className="text-sm font-semibold text-slate-950">{value}</span>
    </div>
  );
}

function StatusTile({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "good" | "neutral";
}) {
  return (
    <div className="rounded-[22px] border border-slate-200/80 bg-slate-50 px-4 py-4">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
        {label}
      </p>
      <p
        className={
          tone === "good"
            ? "mt-3 text-base font-semibold text-emerald-600"
            : "mt-3 text-base font-semibold text-slate-950"
        }
      >
        {value}
      </p>
    </div>
  );
}