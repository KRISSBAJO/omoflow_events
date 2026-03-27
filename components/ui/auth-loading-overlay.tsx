"use client";

import { useAuthStore } from "@/store/use-auth-store";

export function AuthLoadingOverlay() {
  const isLoading = useAuthStore((state) => state.isLoading);

  if (!isLoading) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[100]">
      <div className="h-1 w-full overflow-hidden bg-transparent">
        <div className="h-full w-1/3 animate-pulse rounded-r-full bg-black" />
      </div>
    </div>
  );
}