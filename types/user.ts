export type UserStatus =
  | "ACTIVE"
  | "INVITED"
  | "SUSPENDED"
  | "DISABLED"
  | "ARCHIVED";

export type RoleAssignmentScope =
  | "GLOBAL"
  | (string & {});

export type UserProfile = {
  id?: string;
  firstName?: string | null;
  lastName?: string | null;
  displayName?: string | null;
  countryCode?: string | null;
  timezone?: string | null;
  locale?: string | null;
};

export type UserRolePermission = {
  id?: string;
  permissionId?: string;
  permission?: {
    id: string;
    code: string;
    name?: string | null;
  };
};

export type UserRoleItem = {
  id?: string;
  roleId?: string;
  role?: {
    id: string;
    code: string;
    name?: string | null;
    permissions?: UserRolePermission[];
  };
  scopeType?: RoleAssignmentScope;
  scopeId?: string | null;
};

export type UserRecord = {
  id: string;
  email: string;
  normalizedEmail?: string;
  username?: string | null;
  status: UserStatus;
  phoneNumber?: string | null;
  inviteToken?: string | null;
  inviteExpiresAt?: string | null;
  emailVerifiedAt?: string | null;
  phoneVerifiedAt?: string | null;
  twoFactorEnabled?: boolean;
  lastLoginAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
  profile?: UserProfile | null;
  userRoles?: UserRoleItem[];
};

export type CreateUserPayload = {
  firstName: string;
  lastName: string;
  email: string;
  username?: string;
  password?: string;
};

export type InviteUserPayload = {
  firstName: string;
  lastName: string;
  email: string;
  username?: string;
  roleCodes?: string[];
};

export type RegenerateInvitePayload = {
  expiresAt?: string;
};

export type UpdateUserPayload = {
  firstName?: string;
  lastName?: string;
  displayName?: string;
  phoneNumber?: string;
  countryCode?: string;
  timezone?: string;
  locale?: string;
};

export type UpdateUserStatusPayload = {
  status: UserStatus;
};

export type ChangeUserPasswordPayload = {
  newPassword: string;
};

export type ChangeMyPasswordPayload = {
  currentPassword: string;
  newPassword: string;
};

export type AssignSystemRolePayload = {
  roleCode: string;
  scopeType?: RoleAssignmentScope;
  scopeId?: string;
};