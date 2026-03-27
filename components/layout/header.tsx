"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Search,
  ShoppingBag,
  Ticket,
  User,
  Users,
  X,
  BadgePercent,
} from "lucide-react";

import type { NavigationItem } from "@/types/landing";
import { useAuth } from "@/hooks/use-auth";
import { useAuthStore } from "@/store/use-auth-store";

type HeaderProps = {
  navigation: NavigationItem[];
};

type AccountMenuItem = {
  id: string;
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  show?: boolean;
};

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function getInitials(name?: string | null, email?: string | null) {
  const base = name?.trim() || email?.trim() || "User";
  const parts = base.split(/\s+/).filter(Boolean);

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase();
}

export function Header({ navigation }: HeaderProps) {
  const pathname = usePathname();
  const profileRef = useRef<HTMLDivElement | null>(null);

  const { user, isAuthenticated, isHydrated } = useAuthStore();
  const { logout, isLoading } = useAuth();

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const permissions = useMemo(
    () => (Array.isArray(user?.permissions) ? user.permissions : []),
    [user?.permissions],
  );

  const roles = useMemo(
    () => (Array.isArray(user?.roles) ? user.roles : []),
    [user?.roles],
  );

  const hasAnyPermission = useMemo(
    () => (required: string[]) => required.some((permission) => permissions.includes(permission)),
    [permissions],
  );

  const hasAnyRole = useMemo(
    () => (required: string[]) => required.some((role) => roles.includes(role)),
    [roles],
  );

  const displayName = useMemo(() => {
    if (!user) return "My Account";

    return (
      user.profile?.displayName ||
      [user.profile?.firstName, user.profile?.lastName]
        .filter(Boolean)
        .join(" ")
        .trim() ||
      user.username ||
      user.email ||
      "My Account"
    );
  }, [user]);

  const canAccessOrganizer = useMemo(() => {
    return (
      hasAnyPermission([
        "events.create",
        "events.update.all",
        "workspaces.read",
        "workspaces.members.manage",
        "promotions.read",
        "promotions.manage",
      ]) ||
      hasAnyRole([
        "SUPER_ADMIN",
        "ADMIN",
        "OWNER",
        "ORGANIZER",
        "EVENT_MANAGER",
        "TICKETING_MANAGER",
      ])
    );
  }, [hasAnyPermission, hasAnyRole]);

  const canAccessPromotions = useMemo(() => {
    return (
      hasAnyPermission([
        "promotions.read",
        "promotions.manage",
        "promotions.validate",
      ]) ||
      hasAnyRole(["SUPER_ADMIN", "ADMIN"])
    );
  }, [hasAnyPermission, hasAnyRole]);

  const canAccessWorkspace = useMemo(() => {
    return (
      hasAnyPermission([
        "workspaces.read",
        "workspaces.update",
        "workspaces.members.manage",
        "workspaces.invitations.manage",
      ]) ||
      hasAnyRole(["SUPER_ADMIN", "ADMIN", "OWNER"])
    );
  }, [hasAnyPermission, hasAnyRole]);

  const canAccessAdmin = useMemo(() => {
    return hasAnyRole(["SUPER_ADMIN", "ADMIN"]);
  }, [hasAnyRole]);

  const accountMenuItems = useMemo<AccountMenuItem[]>(() => {
    return [
      {
        id: "account",
        label: "My Account",
        href: "/myAccount/manage/account",
        icon: User,
        show: true,
      },
      {
        id: "orders",
        label: "Orders",
        href: "/myAccount/manage/orders",
        icon: ShoppingBag,
        show: true,
      },
      {
        id: "favorites",
        label: "Favorites",
        href: "/myAccount/manage/favorites",
        icon: Heart,
        show: true,
      },
      {
        id: "tickets",
        label: "My Tickets",
        href: "/myTickets/sales",
        icon: Ticket,
        show: true,
      },
      {
        id: "workspace",
        label: "Workspace",
        href: "/myAccount/manage/workspace",
        icon: Users,
        show: canAccessWorkspace,
      },
      {
        id: "promotions",
        label: "Promotions",
        href: "/promotions",
        icon: BadgePercent,
        show: canAccessPromotions,
      },
      {
        id: "organizer",
        label: "Organizer Dashboard",
        href: "/organizerAccess",
        icon: LayoutDashboard,
        show: canAccessOrganizer,
      },
      {
        id: "admin",
        label: "Admin Dashboard",
        href: "/admin",
        icon: LayoutDashboard,
        show: canAccessAdmin,
      },
    ].filter((item) => item.show !== false);
  }, [
    canAccessWorkspace,
    canAccessPromotions,
    canAccessOrganizer,
    canAccessAdmin,
  ]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setIsProfileOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsProfileOpen(false);
        setIsMobileMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    setIsProfileOpen(false);
    setIsMobileMenuOpen(false);
  }, [pathname]);

  async function handleLogout() {
    await logout("/login");
    setIsProfileOpen(false);
    setIsMobileMenuOpen(false);
  }

  const authReady = isHydrated;
  const showLoggedIn = authReady && isAuthenticated;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/92 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-8">
        <div className="flex h-[76px] items-center justify-between gap-4">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-3"
            aria-label="OmoShow Events home"
          >
            <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl border border-[rgba(109,40,255,0.14)] bg-[linear-gradient(180deg,#F8F4FF_0%,#F1E9FF_100%)] shadow-[0_8px_22px_rgba(109,40,255,0.10)]">
              <Image
                src="/images/omo.png"
                alt="OmoShow Events"
                width={24}
                height={24}
                priority
                className="h-6 w-6 object-contain"
              />
            </div>

            <div className="flex flex-col leading-none">
              <span className="text-[1.02rem] font-semibold tracking-[-0.03em] text-slate-950 sm:text-[1.08rem]">
                Omo<span className="text-[#6D28FF]">Show</span>
              </span>
              <span className="mt-1 text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-slate-400">
                Events
              </span>
            </div>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center rounded-full border border-slate-200 bg-white p-1 lg:flex"
          >
            {navigation.map((item, index) => {
              const href = (item as { href?: string }).href || "#";
              const isActive = href !== "#" ? pathname === href : index === 0;

              return (
                <Link
                  key={item.id}
                  href={href}
                  className={cx(
                    "rounded-full px-5 py-2.5 text-sm font-medium transition-all duration-200",
                    isActive
                      ? "bg-brand-500 text-white!"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-950",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              aria-label="Search events"
              className="hidden h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition hover:border-[#6D28FF]/30 hover:text-[#6D28FF] md:inline-flex"
            >
              <Search className="h-4.5 w-4.5" />
            </button>

            {!showLoggedIn ? (
              <>
                <Link
                  href="/register"
                  className="hidden rounded-full px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:text-slate-950 md:inline-flex "
                >
                  Sign Up
                </Link>

                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white! shadow-[0_10px_24px_rgba(109,40,255,0.26)] transition hover:bg-brand-600"
                >
                  <LogIn className="h-4 w-4" />
                  Log In
                </Link>
              </>
            ) : (
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={isProfileOpen}
                  onClick={() => setIsProfileOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-2 py-2 shadow-[0_8px_20px_rgba(15,23,42,0.05)] transition hover:border-[#6D28FF]/25 hover:bg-slate-50"
                >
                  <div className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-100 text-xs font-semibold text-[#6D28FF]">
                    {getInitials(displayName, user?.email)}
                  </div>

                  <span className="hidden max-w-[120px] truncate text-sm font-medium text-slate-700 sm:block">
                    {displayName}
                  </span>

                  <ChevronDown
                    className={cx(
                      "hidden h-4 w-4 text-slate-500 transition-transform duration-200 sm:block",
                      isProfileOpen && "rotate-180",
                    )}
                  />
                </button>

                <div
                  className={cx(
                    "absolute right-0 top-[calc(100%+12px)] hidden w-75 overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-[0_24px_60px_rgba(15,23,42,0.14)] md:block",
                    isProfileOpen
                      ? "visible opacity-100"
                      : "invisible opacity-0",
                  )}
                >
                  <div className="border-b border-slate-100 px-5 py-4">
                    <p className="text-sm font-semibold text-slate-950">
                      {displayName}
                    </p>
                    <p className="mt-1 truncate text-xs text-slate-500">
                      {user?.email}
                    </p>
                  </div>

                  <div className="py-2">
                    {accountMenuItems.map((item) => {
                      const Icon = item.icon;

                      return (
                        <Link
                          key={item.id}
                          href={item.href}
                          className="flex items-center gap-3 px-5 py-3 text-sm text-slate-700 transition hover:bg-[#F8F4FF] hover:text-slate-950"
                        >
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-[#6D28FF]">
                            <Icon className="h-4 w-4" />
                          </span>
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>

                  <div className="border-t border-slate-100 bg-slate-50/70 p-2">
                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={isLoading}
                      className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left text-sm font-medium text-slate-700 transition hover:bg-white hover:text-slate-950 disabled:opacity-60"
                    >
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700">
                        <LogOut className="h-4 w-4" />
                      </span>
                      {isLoading ? "Logging out..." : "Log Out"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setIsMobileMenuOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      <div
        className={cx(
          "fixed inset-0 z-[60] transition lg:hidden",
          isMobileMenuOpen ? "visible" : "invisible",
        )}
      >
        <div
          className={cx(
            "absolute inset-0 bg-slate-950/35 transition-opacity",
            isMobileMenuOpen ? "opacity-100" : "opacity-0",
          )}
          onClick={() => setIsMobileMenuOpen(false)}
        />

        <div
          className={cx(
            "absolute right-0 top-0 h-full w-[90%] max-w-[360px] bg-white shadow-[0_24px_60px_rgba(15,23,42,0.18)] transition-transform duration-300",
            isMobileMenuOpen ? "translate-x-0" : "translate-x-full",
          )}
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5">
            <div className="flex items-center gap-3">
              <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-2xl border border-[rgba(109,40,255,0.14)] bg-[linear-gradient(180deg,#F8F4FF_0%,#F1E9FF_100%)]">
                <Image
                  src="/images/omo.png"
                  alt="OmoShow Events"
                  width={22}
                  height={22}
                  className="h-5.5 w-5.5 object-contain"
                />
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-base font-semibold tracking-[-0.03em] text-slate-950">
                  Omo<span className="text-[#6D28FF]">Show</span>
                </span>
                <span className="mt-1 text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-slate-400">
                  Events
                </span>
              </div>
            </div>

            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setIsMobileMenuOpen(false)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="px-5 py-5">
            <div className="mb-4 flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
              <Search className="h-4.5 w-4.5 text-[#6D28FF]" />
              <input
                type="text"
                placeholder="Search events"
                className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
              />
            </div>

            <div className="space-y-1">
              {navigation.map((item) => {
                const href = (item as { href?: string }).href || "#";
                const isActive = href !== "#" ? pathname === href : false;

                return (
                  <Link
                    key={item.id}
                    href={href}
                    className={cx(
                      "flex w-full items-center rounded-2xl px-4 py-3 text-left text-sm font-medium transition",
                      isActive
                        ? "bg-[#F4EEFF] text-[#6D28FF]"
                        : "text-slate-700 hover:bg-slate-50",
                    )}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>

            {showLoggedIn ? (
              <>
                <div className="my-5 h-px bg-slate-100" />

                <div className="mb-4 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
                  <p className="text-sm font-semibold text-slate-950">
                    {displayName}
                  </p>
                  <p className="mt-1 truncate text-xs text-slate-500">
                    {user?.email}
                  </p>
                </div>

                <div className="space-y-1">
                  {accountMenuItems.map((item) => {
                    const Icon = item.icon;

                    return (
                      <Link
                        key={item.id}
                        href={item.href}
                        className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm text-slate-700 transition hover:bg-slate-50"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-[#6D28FF]">
                          <Icon className="h-4 w-4" />
                        </span>
                        {item.label}
                      </Link>
                    );
                  })}

                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={isLoading}
                    className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                  >
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-700">
                      <LogOut className="h-4 w-4" />
                    </span>
                    {isLoading ? "Logging out..." : "Log Out"}
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="my-5 h-px bg-slate-100" />

                <div className="flex flex-col gap-3">
                  <Link
                    href="/register"
                    className="inline-flex items-center justify-center rounded-full border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Sign Up
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex items-center justify-center rounded-full bg-[#6D28FF] px-5 py-3 text-sm font-semibold text-white"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Log In
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}