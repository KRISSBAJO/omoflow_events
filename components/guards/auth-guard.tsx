"use client";

import { useEffect, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/use-auth-store";
import { PageSkeleton } from "@/components/ui/page-skeleton";

type AuthGuardProps = {
  children: React.ReactNode;
  redirectTo?: string;
  loadingFallback?: React.ReactNode;
};

export function AuthGuard({
  children,
  redirectTo = "/login",
  loadingFallback = <PageSkeleton title="Checking session..." />,
}: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);

  const redirectUrl = useMemo(() => {
    if (!pathname || pathname === redirectTo) {
      return redirectTo;
    }

    return `${redirectTo}?next=${encodeURIComponent(pathname)}`;
  }, [pathname, redirectTo]);

  useEffect(() => {
    if (!isHydrated) return;
    if (isAuthenticated) return;

    router.replace(redirectUrl);
  }, [isAuthenticated, isHydrated, redirectUrl, router]);

  if (!isHydrated) {
    return <>{loadingFallback}</>;
  }

  if (!isAuthenticated) {
    return <PageSkeleton title="Redirecting..." />;
  }

  return <>{children}</>;
}