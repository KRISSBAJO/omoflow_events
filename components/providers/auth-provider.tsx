"use client";

import { useEffect, useRef } from "react";
import { useAuth } from "@/hooks/use-auth";

type AuthProviderProps = {
  children: React.ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const { bootstrap } = useAuth();
  const hasBootstrappedRef = useRef(false);

  useEffect(() => {
    if (hasBootstrappedRef.current) return;
    hasBootstrappedRef.current = true;

    void bootstrap();
  }, [bootstrap]);

  return <>{children}</>;
}