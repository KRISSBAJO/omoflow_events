export type UserStatus =
  | "ACTIVE"
  | "INVITED"
  | "SUSPENDED"
  | "DISABLED"
  | "ARCHIVED";

export type AuthUser = {
  id: string;
  email: string;
  username?: string | null;
  status: string;
  roles: string[];
  permissions: string[];
  profile?: {
    firstName?: string | null;
    lastName?: string | null;
    displayName?: string | null;
    countryCode?: string | null;
    timezone?: string | null;
    locale?: string | null;

  } | null;
};

export type AuthMessageResponse = {
  success: boolean;
  message: string;
};

export type AuthTokens = {
  accessToken: string;
};

export type AuthResponse = {
  accessToken: string;
  user: AuthUser;
};

export type RefreshResponse = {
  accessToken: string;
  user: AuthUser;
};

export type LoginPayload = {
  identity: string;
  password: string;
};

export type RegisterPayload = {
  email: string;
  username?: string;
  firstName: string;
  lastName: string;
  password: string;
};

export type RegisterResponse = {
  success: boolean;
  message: string;
};

export type VerifyEmailPayload = {
  token: string;
};


export type RefreshPayload = {
  refreshToken: string;
};


export type AuthProfile = {
  firstName?: string | null;
  lastName?: string | null;
  displayName?: string | null;
  countryCode?: string | null;
  timezone?: string | null;
  locale?: string | null;
};

export type ResendVerificationPayload = {
  email: string;
};

export type ForgotPasswordPayload = {
  email: string;
};

export type ResetPasswordPayload = {
  token: string;
  password: string;
};

export type ChangeMyPasswordPayload = {
  currentPassword: string;
  newPassword: string;
};

export type AcceptInvitePayload = {
  token: string;
  username?: string;
  password: string;
};

export type ResendInvitePayload = {
  email: string;
};