import { apiRequest, logoutRequest } from "@/lib/api-client";
import { clearSession } from "@/lib/auth-storage";
import type {
  AcceptInvitePayload,
  AuthMessageResponse,
  AuthResponse,
  ChangeMyPasswordPayload,
  ForgotPasswordPayload,
  LoginPayload,
  RegisterPayload,
  ResendInvitePayload,
  ResendVerificationPayload,
  ResetPasswordPayload,
  VerifyEmailPayload,
} from "@/types/auth";

export const authService = {
  async register(payload: RegisterPayload) {
    return apiRequest<AuthMessageResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async verifyEmail(payload: VerifyEmailPayload) {
    return apiRequest<AuthResponse>("/auth/verify-email", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async resendVerification(payload: ResendVerificationPayload) {
    return apiRequest<AuthMessageResponse>("/auth/resend-verification", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async login(payload: LoginPayload) {
    return apiRequest<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async me() {
    return apiRequest<AuthResponse["user"]>("/auth/me", {
      method: "GET",
      auth: true,
    });
  },

  async forgotPassword(payload: ForgotPasswordPayload) {
    return apiRequest<AuthMessageResponse>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async resetPassword(payload: ResetPasswordPayload) {
    return apiRequest<AuthResponse>("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async changeMyPassword(payload: ChangeMyPasswordPayload) {
    return apiRequest<AuthMessageResponse>("/auth/change-password", {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async acceptInvite(payload: AcceptInvitePayload) {
    return apiRequest<AuthResponse>("/auth/accept-invite", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async resendInvite(payload: ResendInvitePayload) {
    return apiRequest<AuthMessageResponse>("/auth/resend-invite", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async logout() {
    return logoutRequest();
  },

  clear() {
    clearSession();
  },
};