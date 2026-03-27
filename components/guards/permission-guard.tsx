"use client";

import { usePermissions } from "@/hooks/use-permissions";

type PermissionGuardProps = {
  children: React.ReactNode;
  permissions?: string[];
  roles?: string[];
  requireAll?: boolean;
  requireAllRoles?: boolean;
  fallback?: React.ReactNode;
  loadingFallback?: React.ReactNode;
  requireAuth?: boolean;
};

export function PermissionGuard({
  children,
  permissions = [],
  roles = [],
  requireAll = false,
  requireAllRoles = false,
  fallback = null,
  loadingFallback = null,
  requireAuth = false,
}: PermissionGuardProps) {
  const {
    isHydrated,
    isAuthenticated,
    hasAnyPermission,
    hasAllPermissions,
    hasAnyRole,
    hasAllRoles,
  } = usePermissions();

  if (!isHydrated) {
    return <>{loadingFallback}</>;
  }

  if (requireAuth && !isAuthenticated) {
    return <>{fallback}</>;
  }

  const permissionPass =
    permissions.length === 0
      ? true
      : requireAll
        ? hasAllPermissions(permissions)
        : hasAnyPermission(permissions);

  const rolePass =
    roles.length === 0
      ? true
      : requireAllRoles
        ? hasAllRoles(roles)
        : hasAnyRole(roles);

  if (!permissionPass || !rolePass) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}