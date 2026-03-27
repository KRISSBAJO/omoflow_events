import { apiRequest } from "@/lib/api-client";
import type {
  AddRolePermissionPayload,
  AssignRolePayload,
  CreateRolePayload,
  PermissionRecord,
  RoleRecord,
  UpdateRolePayload,
} from "@/types/rbac";

export const rbacService = {
  async getPermissions() {
    return apiRequest<PermissionRecord[]>("/permissions", {
      method: "GET",
      auth: true,
    });
  },

  async syncSystemPermissions() {
    return apiRequest<{
      success: boolean;
      syncedPermissions: number;
      syncedRoles: number;
      syncedRolePermissionLinks: number;
      permissions: string[];
      roles: string[];
    }>("/permissions/sync", {
      method: "POST",
      auth: true,
    });
  },

  async getRoles() {
    return apiRequest<RoleRecord[]>("/roles", {
      method: "GET",
      auth: true,
    });
  },

  async getRole(id: string) {
    return apiRequest<RoleRecord>(`/roles/${id}`, {
      method: "GET",
      auth: true,
    });
  },

  async createRole(payload: CreateRolePayload) {
    return apiRequest<RoleRecord>("/roles", {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async updateRole(id: string, payload: UpdateRolePayload) {
    return apiRequest<RoleRecord>(`/roles/${id}`, {
      method: "PATCH",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async addPermissionToRole(roleId: string, payload: AddRolePermissionPayload) {
    return apiRequest<RoleRecord | { success?: boolean }>(
      `/roles/${roleId}/permissions`,
      {
        method: "POST",
        auth: true,
        body: JSON.stringify(payload),
      },
    );
  },

  async removePermissionFromRole(roleId: string, permissionId: string) {
    return apiRequest<{ success?: boolean }>(
      `/roles/${roleId}/permissions/${permissionId}`,
      {
        method: "DELETE",
        auth: true,
      },
    );
  },

  async assignRole(payload: AssignRolePayload) {
    return apiRequest<{ success?: boolean } | unknown>("/roles/assignments", {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async unassignRole(payload: AssignRolePayload) {
    return apiRequest<{ success?: boolean }>("/roles/assignments", {
      method: "DELETE",
      auth: true,
      body: JSON.stringify(payload),
    });
  },
};