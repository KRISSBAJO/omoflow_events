"use client";

import { useCallback, useState } from "react";
import { rbacService } from "@/services/rbac.service";
import type {
  AddRolePermissionPayload,
  AssignRolePayload,
  CreateRolePayload,
  PermissionRecord,
  RoleRecord,
  UpdateRolePayload,
} from "@/types/rbac";

export function useRbac() {
  const [permissions, setPermissions] = useState<PermissionRecord[]>([]);
  const [roles, setRoles] = useState<RoleRecord[]>([]);
  const [role, setRole] = useState<RoleRecord | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const clearError = useCallback(() => {
    setError("");
  }, []);

  const loadPermissions = useCallback(async () => {
    try {
      setError("");
      setIsLoading(true);
      const data = await rbacService.getPermissions();
      setPermissions(data);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load permissions";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadRoles = useCallback(async () => {
    try {
      setError("");
      setIsLoading(true);
      const data = await rbacService.getRoles();
      setRoles(data);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load roles";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadRole = useCallback(async (roleId: string) => {
    try {
      setError("");
      setIsLoading(true);
      const data = await rbacService.getRole(roleId);
      setRole(data);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load role";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createRole = useCallback(async (payload: CreateRolePayload) => {
    try {
      setError("");
      setIsLoading(true);
      const created = await rbacService.createRole(payload);
      setRoles((prev) => [created, ...prev]);
      return created;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to create role";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateRole = useCallback(async (roleId: string, payload: UpdateRolePayload) => {
    try {
      setError("");
      setIsLoading(true);
      const updated = await rbacService.updateRole(roleId, payload);

      setRoles((prev) =>
        prev.map((item) => (item.id === roleId ? updated : item)),
      );

      if (role?.id === roleId) {
        setRole(updated);
      }

      return updated;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update role";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [role?.id]);

  const addPermissionToRole = useCallback(
    async (roleId: string, payload: AddRolePermissionPayload) => {
      try {
        setError("");
        setIsLoading(true);
        await rbacService.addPermissionToRole(roleId, payload);
        const refreshed = await rbacService.getRole(roleId);

        setRole(refreshed);
        setRoles((prev) =>
          prev.map((item) => (item.id === roleId ? refreshed : item)),
        );

        return refreshed;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to add permission";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const removePermissionFromRole = useCallback(
    async (roleId: string, permissionId: string) => {
      try {
        setError("");
        setIsLoading(true);
        await rbacService.removePermissionFromRole(roleId, permissionId);
        const refreshed = await rbacService.getRole(roleId);

        setRole(refreshed);
        setRoles((prev) =>
          prev.map((item) => (item.id === roleId ? refreshed : item)),
        );

        return refreshed;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to remove permission";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const syncSystemPermissions = useCallback(async () => {
    try {
      setError("");
      setIsLoading(true);
      const result = await rbacService.syncSystemPermissions();
      await Promise.all([loadPermissions(), loadRoles()]);
      return result;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to sync permissions";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [loadPermissions, loadRoles]);

  const assignRole = useCallback(async (payload: AssignRolePayload) => {
    try {
      setError("");
      setIsLoading(true);
      return await rbacService.assignRole(payload);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to assign role";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const unassignRole = useCallback(async (payload: AssignRolePayload) => {
    try {
      setError("");
      setIsLoading(true);
      return await rbacService.unassignRole(payload);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to unassign role";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    permissions,
    roles,
    role,
    isLoading,
    error,
    clearError,
    loadPermissions,
    loadRoles,
    loadRole,
    createRole,
    updateRole,
    addPermissionToRole,
    removePermissionFromRole,
    syncSystemPermissions,
    assignRole,
    unassignRole,
  };
}