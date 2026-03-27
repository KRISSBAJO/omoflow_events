"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/use-auth-store";
import { authService } from "@/services/auth.service";
import { getAccessToken, getStoredUser } from "@/lib/auth-storage";
import type {
  AcceptInvitePayload,
  ChangeMyPasswordPayload,
  ForgotPasswordPayload,
  LoginPayload,
  RegisterPayload,
  ResendInvitePayload,
  ResendVerificationPayload,
  ResetPasswordPayload,
} from "@/types/auth";

export function useAuth() {
  const router = useRouter();
  const {
    user,
    isAuthenticated,
    isHydrated,
    isLoading,
    setSession,
    setUser,
    setHydrated,
    setLoading,
    clearSession,
  } = useAuthStore();

  const bootstrap = useCallback(async () => {
    try {
      setLoading(true);

      const storedUser = getStoredUser();
      const accessToken = getAccessToken();

      if (!storedUser || !accessToken) {
        clearSession();
        return;
      }

      setSession({
        user: storedUser,
        accessToken,
      });

      const freshUser = await authService.me();
      setUser(freshUser);
    } catch {
      authService.clear();
      clearSession();
    } finally {
      setLoading(false);
      setHydrated(true);
    }
  }, [clearSession, setHydrated, setLoading, setSession, setUser]);

  const login = useCallback(
    async (payload: LoginPayload) => {
      setLoading(true);
      try {
        const data = await authService.login(payload);

        setSession({
          user: data.user,
          accessToken: data.accessToken,
        });

        return data;
      } finally {
        setLoading(false);
      }
    },
    [setLoading, setSession],
  );

  const register = useCallback(
    async (payload: RegisterPayload) => {
      setLoading(true);
      try {
        return await authService.register(payload);
      } finally {
        setLoading(false);
      }
    },
    [setLoading],
  );

  const verifyEmail = useCallback(
    async (token: string) => {
      setLoading(true);
      try {
        const data = await authService.verifyEmail({ token });

        setSession({
          user: data.user,
          accessToken: data.accessToken,
        });

        return data;
      } finally {
        setLoading(false);
      }
    },
    [setLoading, setSession],
  );

  const resendVerification = useCallback(
    async (payload: ResendVerificationPayload) => {
      setLoading(true);
      try {
        return await authService.resendVerification(payload);
      } finally {
        setLoading(false);
      }
    },
    [setLoading],
  );

  const forgotPassword = useCallback(
    async (payload: ForgotPasswordPayload) => {
      setLoading(true);
      try {
        return await authService.forgotPassword(payload);
      } finally {
        setLoading(false);
      }
    },
    [setLoading],
  );

  const resetPassword = useCallback(
    async (payload: ResetPasswordPayload) => {
      setLoading(true);
      try {
        const data = await authService.resetPassword(payload);

        setSession({
          user: data.user,
          accessToken: data.accessToken,
        });

        return data;
      } finally {
        setLoading(false);
      }
    },
    [setLoading, setSession],
  );

  const changePassword = useCallback(
    async (
      payload: ChangeMyPasswordPayload,
      redirectTo = "/login?passwordChanged=1",
    ) => {
      setLoading(true);
      try {
        const data = await authService.changeMyPassword(payload);

        try {
          await authService.logout();
        } catch {
          // ignore, session is cleared below regardless
        }

        clearSession();
        router.push(redirectTo);

        return data;
      } finally {
        setLoading(false);
      }
    },
    [clearSession, router, setLoading],
  );

  const acceptInvite = useCallback(
    async (payload: AcceptInvitePayload) => {
      setLoading(true);
      try {
        const data = await authService.acceptInvite(payload);

        setSession({
          user: data.user,
          accessToken: data.accessToken,
        });

        return data;
      } finally {
        setLoading(false);
      }
    },
    [setLoading, setSession],
  );

  const resendInvite = useCallback(
    async (payload: ResendInvitePayload) => {
      setLoading(true);
      try {
        return await authService.resendInvite(payload);
      } finally {
        setLoading(false);
      }
    },
    [setLoading],
  );

  const logout = useCallback(
    async (redirectTo = "/login") => {
      setLoading(true);
      try {
        await authService.logout();
      } finally {
        clearSession();
        setLoading(false);
        router.push(redirectTo);
      }
    },
    [clearSession, router, setLoading],
  );

  return {
    user,
    isAuthenticated,
    isHydrated,
    isLoading,
    bootstrap,
    login,
    register,
    verifyEmail,
    resendVerification,
    forgotPassword,
    resetPassword,
    changePassword,
    acceptInvite,
    resendInvite,
    logout,
  };
}