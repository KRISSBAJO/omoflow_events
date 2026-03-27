export type PermissionRecord = {
  id: string;
  code: string;
  name?: string | null;
};

export type RolePermissionRecord = {
  id?: string;
  roleId?: string;
  permissionId?: string;
  permission?: PermissionRecord;
};

export type RoleRecord = {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  isSystem?: boolean;
  permissions?: RolePermissionRecord[];
  userRoles?: Array<{
    id?: string;
    userId?: string;
    scopeType?: string;
    scopeId?: string | null;
  }>;
};

export type CreateRolePayload = {
  code: string;
  name: string;
  description?: string;
  isSystem?: boolean;
};

export type UpdateRolePayload = {
  name?: string;
  description?: string;
};

export type AddRolePermissionPayload = {
  permissionId: string;
};

export type AssignRolePayload = {
  userId: string;
  roleId: string;
  scopeType?: string;
  scopeId?: string;
};

export type RemoveRolePermissionPayload = {
  permissionId: string;
};