"use client";

import { useMemo } from "react";
import { useAuthStore } from "@/store/use-auth-store";

export function usePermissions() {
  const user = useAuthStore((state) => state.user);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const permissions = useMemo(
    () => (Array.isArray(user?.permissions) ? user.permissions : []),
    [user?.permissions],
  );

  const roles = useMemo(
    () => (Array.isArray(user?.roles) ? user.roles : []),
    [user?.roles],
  );

  const api = useMemo(() => {
    const isSuperAdmin = roles.includes("SUPER_ADMIN");

    const hasPermission = (permission: string) =>
      isSuperAdmin ||
      permissions.includes("*") ||
      permissions.includes(permission);

    const hasAnyPermission = (required: string[]) =>
      required.some((permission) => hasPermission(permission));

    const hasAllPermissions = (required: string[]) =>
      required.every((permission) => hasPermission(permission));

    const hasRole = (role: string) => roles.includes(role);

    const hasAnyRole = (required: string[]) =>
      required.some((role) => hasRole(role));

    const hasAllRoles = (required: string[]) =>
      required.every((role) => hasRole(role));

    return {
      user,
      isHydrated,
      isAuthenticated,
      isSuperAdmin,
      permissions,
      roles,
      hasPermission,
      hasAnyPermission,
      hasAllPermissions,
      hasRole,
      hasAnyRole,
      hasAllRoles,
    };
  }, [user, isHydrated, isAuthenticated, permissions, roles]);

  return api;
}