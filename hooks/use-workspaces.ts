"use client";

import { useCallback, useState } from "react";
import { workspaceService } from "@/services/workspace.service";
import type {
  AcceptWorkspaceInvitationPayload,
  CreateWorkspacePayload,
  InviteWorkspaceMemberPayload,
  UpdateWorkspaceMemberPayload,
  UpdateWorkspacePayload,
  Workspace,
  WorkspaceInvitation,
  WorkspaceMember,
} from "@/types/workspace";

export function useWorkspaces() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [members, setMembers] = useState<WorkspaceMember[]>([]);
  const [lastInvitation, setLastInvitation] =
    useState<WorkspaceInvitation | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isMembersLoading, setIsMembersLoading] = useState(false);
  const [error, setError] = useState<string>("");

  const clearError = useCallback(() => {
    setError("");
  }, []);

  const loadMine = useCallback(async () => {
    try {
      setError("");
      setIsLoading(true);
      const data = await workspaceService.findMine();
      setWorkspaces(data);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load workspaces";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadOne = useCallback(async (workspaceId: string) => {
    try {
      setError("");
      setIsLoading(true);
      const data = await workspaceService.findOne(workspaceId);
      setWorkspace(data);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load workspace";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createWorkspace = useCallback(
    async (payload: CreateWorkspacePayload) => {
      try {
        setError("");
        setIsLoading(true);
        const created = await workspaceService.create(payload);
        setWorkspaces((prev) => [created, ...prev]);
        return created;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to create workspace";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const updateWorkspace = useCallback(
    async (workspaceId: string, payload: UpdateWorkspacePayload) => {
      try {
        setError("");
        setIsLoading(true);
        const updated = await workspaceService.update(workspaceId, payload);

        setWorkspace(updated);
        setWorkspaces((prev) =>
          prev.map((item) => (item.id === workspaceId ? updated : item)),
        );

        return updated;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to update workspace";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const loadMembers = useCallback(async (workspaceId: string) => {
    try {
      setError("");
      setIsMembersLoading(true);
      const data = await workspaceService.listMembers(workspaceId);
      setMembers(data);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load members";
      setError(message);
      throw err;
    } finally {
      setIsMembersLoading(false);
    }
  }, []);

  const inviteMember = useCallback(
    async (workspaceId: string, payload: InviteWorkspaceMemberPayload) => {
      try {
        setError("");
        setIsLoading(true);
        const invitation = await workspaceService.inviteMember(
          workspaceId,
          payload,
        );
        setLastInvitation(invitation);
        return invitation;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to invite member";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const acceptInvitation = useCallback(
    async (payload: AcceptWorkspaceInvitationPayload) => {
      try {
        setError("");
        setIsLoading(true);
        const membership = await workspaceService.acceptInvitation(payload);
        return membership;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to accept invitation";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const updateMember = useCallback(
    async (
      workspaceId: string,
      memberId: string,
      payload: UpdateWorkspaceMemberPayload,
    ) => {
      try {
        setError("");
        setIsLoading(true);
        const updated = await workspaceService.updateMember(
          workspaceId,
          memberId,
          payload,
        );

        setMembers((prev) =>
          prev.map((item) => (item.id === memberId ? updated : item)),
        );

        return updated;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to update member";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const suspendMember = useCallback(
    async (workspaceId: string, memberId: string) => {
      try {
        setError("");
        setIsLoading(true);
        await workspaceService.suspendMember(workspaceId, memberId);
        setMembers((prev) =>
          prev.map((item) =>
            item.id === memberId ? { ...item, status: "SUSPENDED" } : item,
          ),
        );
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to suspend member";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const activateMember = useCallback(
    async (workspaceId: string, memberId: string) => {
      try {
        setError("");
        setIsLoading(true);
        await workspaceService.activateMember(workspaceId, memberId);
        setMembers((prev) =>
          prev.map((item) =>
            item.id === memberId ? { ...item, status: "ACTIVE" } : item,
          ),
        );
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to activate member";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const removeMember = useCallback(async (workspaceId: string, memberId: string) => {
    try {
      setError("");
      setIsLoading(true);
      await workspaceService.removeMember(workspaceId, memberId);
      setMembers((prev) => prev.filter((item) => item.id !== memberId));
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to remove member";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    workspaces,
    workspace,
    members,
    lastInvitation,
    isLoading,
    isMembersLoading,
    error,
    clearError,
    loadMine,
    loadOne,
    createWorkspace,
    updateWorkspace,
    loadMembers,
    inviteMember,
    acceptInvitation,
    updateMember,
    suspendMember,
    activateMember,
    removeMember,
  };
}