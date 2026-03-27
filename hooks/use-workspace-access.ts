"use client";

import { useMemo } from "react";
import { useAuthStore } from "@/store/use-auth-store";
import type { WorkspaceMember, WorkspaceRoleCode } from "@/types/workspace";

function roleWeight(role?: WorkspaceRoleCode) {
  switch (role) {
    case "OWNER":
      return 100;
    case "ADMIN":
      return 90;
    case "EVENT_MANAGER":
      return 70;
    case "TICKETING_MANAGER":
      return 60;
    case "FINANCE_VIEWER":
      return 40;
    case "SUPPORT":
      return 30;
    case "READ_ONLY_ANALYST":
      return 20;
    default:
      return 0;
  }
}

export function useWorkspaceAccess(members: WorkspaceMember[]) {
  const user = useAuthStore((state) => state.user);

  return useMemo(() => {
    const me = members.find((member) => member.userId === user?.id);
    const role = me?.role;

    const canEditWorkspace =
      role === "OWNER" || role === "ADMIN";

    const canManageMembers =
      role === "OWNER" || role === "ADMIN";

    const canInviteMembers =
      role === "OWNER" || role === "ADMIN";

    const canManageEvents =
      role === "OWNER" ||
      role === "ADMIN" ||
      role === "EVENT_MANAGER";

    const canManageTicketing =
      role === "OWNER" ||
      role === "ADMIN" ||
      role === "TICKETING_MANAGER";

    const canViewFinance =
      role === "OWNER" ||
      role === "ADMIN" ||
      role === "FINANCE_VIEWER";

    return {
      me,
      role,
      roleWeight: roleWeight(role),
      canEditWorkspace,
      canManageMembers,
      canInviteMembers,
      canManageEvents,
      canManageTicketing,
      canViewFinance,
    };
  }, [members, user?.id]);
}