import { apiRequest } from "@/lib/api-client";
import type {
  AssignSystemRolePayload,
  ChangeMyPasswordPayload,
  ChangeUserPasswordPayload,
  CreateUserPayload,
  InviteUserPayload,
  RegenerateInvitePayload,
  UpdateUserPayload,
  UpdateUserStatusPayload,
  UserRecord,
} from "@/types/user";

export const userService = {
  async create(payload: CreateUserPayload) {
    return apiRequest<UserRecord>("/users", {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async invite(payload: InviteUserPayload) {
    return apiRequest<UserRecord>("/users/invite", {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async regenerateInvite(userId: string, payload: RegenerateInvitePayload) {
    return apiRequest<UserRecord>(`/users/${userId}/invitations/regenerate`, {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async findAll() {
    return apiRequest<UserRecord[]>("/users", {
      method: "GET",
      auth: true,
    });
  },

  async findMe() {
    return apiRequest<UserRecord>("/users/me", {
      method: "GET",
      auth: true,
    });
  },

  async findOne(userId: string) {
    return apiRequest<UserRecord>(`/users/${userId}`, {
      method: "GET",
      auth: true,
    });
  },

  async updateMe(payload: UpdateUserPayload) {
    return apiRequest<UserRecord>("/users/me", {
      method: "PATCH",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async changeMyPassword(payload: ChangeMyPasswordPayload) {
    return apiRequest<{ success?: boolean } | UserRecord>(
      "/users/me/change-password",
      {
        method: "POST",
        auth: true,
        body: JSON.stringify(payload),
      },
    );
  },

  async update(userId: string, payload: UpdateUserPayload) {
    return apiRequest<UserRecord>(`/users/${userId}`, {
      method: "PATCH",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async updateStatus(userId: string, payload: UpdateUserStatusPayload) {
    return apiRequest<UserRecord>(`/users/${userId}/status`, {
      method: "PATCH",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async changePassword(userId: string, payload: ChangeUserPasswordPayload) {
    return apiRequest<UserRecord>(`/users/${userId}/password`, {
      method: "PATCH",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async assignSystemRole(userId: string, payload: AssignSystemRolePayload) {
    return apiRequest<UserRecord | { success?: boolean }>(
      `/users/${userId}/system-role`,
      {
        method: "POST",
        auth: true,
        body: JSON.stringify(payload),
      },
    );
  },

  async revokeSessions(userId: string) {
    return apiRequest<{ count?: number; success?: boolean }>(
      `/users/${userId}/revoke-sessions`,
      {
        method: "POST",
        auth: true,
      },
    );
  },
};