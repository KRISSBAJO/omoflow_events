import { apiRequest } from "@/lib/api-client";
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

export const workspaceService = {
  async create(payload: CreateWorkspacePayload) {
    return apiRequest<Workspace>("/workspaces", {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async findMine() {
    return apiRequest<Workspace[]>("/workspaces/mine", {
      method: "GET",
      auth: true,
    });
  },

  async findOne(id: string) {
    return apiRequest<Workspace>(`/workspaces/${id}`, {
      method: "GET",
      auth: true,
    });
  },

  async update(id: string, payload: UpdateWorkspacePayload) {
    return apiRequest<Workspace>(`/workspaces/${id}`, {
      method: "PATCH",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async listMembers(id: string) {
    return apiRequest<WorkspaceMember[]>(`/workspaces/${id}/members`, {
      method: "GET",
      auth: true,
    });
  },

  async inviteMember(id: string, payload: InviteWorkspaceMemberPayload) {
    return apiRequest<WorkspaceInvitation>(`/workspaces/${id}/members/invite`, {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async acceptInvitation(payload: AcceptWorkspaceInvitationPayload) {
    return apiRequest<WorkspaceMember>("/workspaces/invitations/accept", {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async updateMember(
    id: string,
    memberId: string,
    payload: UpdateWorkspaceMemberPayload,
  ) {
    return apiRequest<WorkspaceMember>(`/workspaces/${id}/members/${memberId}`, {
      method: "PATCH",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async suspendMember(id: string, memberId: string) {
    return apiRequest<{ success?: boolean }>(
      `/workspaces/${id}/members/${memberId}/suspend`,
      {
        method: "POST",
        auth: true,
      },
    );
  },

  async activateMember(id: string, memberId: string) {
    return apiRequest<{ success?: boolean }>(
      `/workspaces/${id}/members/${memberId}/activate`,
      {
        method: "POST",
        auth: true,
      },
    );
  },

  async removeMember(id: string, memberId: string) {
    return apiRequest<{ success?: boolean }>(
      `/workspaces/${id}/members/${memberId}`,
      {
        method: "DELETE",
        auth: true,
      },
    );
  },
};