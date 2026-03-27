export type WorkspaceRoleCode =
  | "OWNER"
  | "ADMIN"
  | "EVENT_MANAGER"
  | "TICKETING_MANAGER"
  | "FINANCE_VIEWER"
  | "SUPPORT"
  | "READ_ONLY_ANALYST"
  | (string & {});

export type WorkspaceMemberStatus =
  | "ACTIVE"
  | "PENDING"
  | "SUSPENDED"
  | (string & {});

export type WorkspaceUserSummary = {
  id: string;
  email?: string | null;
  username?: string | null;
  profile?: {
    firstName?: string | null;
    lastName?: string | null;
    displayName?: string | null;
  } | null;
};

export type Workspace = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  isActive?: boolean;
  ownerUserId?: string;
  createdAt?: string;
  updatedAt?: string;
  owner?: WorkspaceUserSummary | null;
  members?: WorkspaceMember[];
  invitations?: WorkspaceInvitation[];
};

export type WorkspaceMember = {
  id: string;
  workspaceId: string;
  userId: string;
  role: WorkspaceRoleCode;
  status?: WorkspaceMemberStatus;
  createdAt?: string;
  updatedAt?: string;
  user?: WorkspaceUserSummary | null;
  invitedBy?: WorkspaceUserSummary | null;
};

export type WorkspaceInvitation = {
  id: string;
  workspaceId: string;
  email: string;
  role: WorkspaceRoleCode;
  token?: string;
  expiresAt?: string | null;
  acceptedAt?: string | null;
  revokedAt?: string | null;
  note?: string | null;
  createdAt?: string;
  updatedAt?: string;
  invitedBy?: WorkspaceUserSummary | null;
  acceptedBy?: WorkspaceUserSummary | null;
};

export type CreateWorkspacePayload = {
  name: string;
  slug?: string;
  description?: string;
};

export type UpdateWorkspacePayload = {
  name?: string;
  slug?: string;
  description?: string;
};

export type InviteWorkspaceMemberPayload = {
  email: string;
  role: WorkspaceRoleCode;
  note?: string;
};

export type AcceptWorkspaceInvitationPayload = {
  token: string;
};

export type UpdateWorkspaceMemberPayload = {
  role?: WorkspaceRoleCode;
};