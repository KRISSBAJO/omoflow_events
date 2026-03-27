"use client";

import { create } from "zustand";
import {
  clearSession as clearStoredSession,
  setSession as persistSession,
  updateStoredUser,
} from "@/lib/auth-storage";
import type { AuthUser } from "@/types/auth";

type SessionPayload = {
  user: AuthUser;
  accessToken: string;
};

type AuthState = {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  isLoading: boolean;

  setSession: (payload: SessionPayload) => void;
  setUser: (user: AuthUser | null) => void;
  setHydrated: (value: boolean) => void;
  setLoading: (value: boolean) => void;
  clearSession: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isHydrated: false,
  isLoading: false,

  setSession: ({ user, accessToken }) => {
    persistSession({ accessToken }, user);

    set({
      user,
      accessToken,
      isAuthenticated: true,
    });
  },

  setUser: (user) => {
    if (user) {
      updateStoredUser(user);
    }

    set((state) => ({
      user,
      isAuthenticated: !!user && !!state.accessToken,
    }));
  },

  setHydrated: (value) =>
    set({
      isHydrated: value,
    }),

  setLoading: (value) =>
    set({
      isLoading: value,
    }),

  clearSession: () => {
    clearStoredSession();

    set({
      user: null,
      accessToken: null,
      isAuthenticated: false,
    });
  },
}));