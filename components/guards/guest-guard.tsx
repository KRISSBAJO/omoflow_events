"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/use-auth-store";

type GuestGuardProps = {
  children: React.ReactNode;
  redirectTo?: string;
};

export function GuestGuard({
  children,
  redirectTo = "/account",
}: GuestGuardProps) {
  const router = useRouter();
  const { isAuthenticated, isHydrated } = useAuthStore();

  useEffect(() => {
    if (!isHydrated) return;
    if (isAuthenticated) {
      router.replace(redirectTo);
    }
  }, [isAuthenticated, isHydrated, redirectTo, router]);

  if (!isHydrated) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-neutral-500">
        Preparing...
      </div>
    );
  }

  return <>{children}</>;
}