"use client";

import { useCallback, useState } from "react";
import { userService } from "@/services/user.service";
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

export function useUsers() {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [user, setUser] = useState<UserRecord | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const clearError = useCallback(() => {
    setError("");
  }, []);

  const loadUsers = useCallback(async () => {
    try {
      setError("");
      setIsLoading(true);
      const data = await userService.findAll();
      setUsers(data);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load users";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadMe = useCallback(async () => {
    try {
      setError("");
      setIsLoading(true);
      const data = await userService.findMe();
      setUser(data);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load profile";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadUser = useCallback(async (userId: string) => {
    try {
      setError("");
      setIsLoading(true);
      const data = await userService.findOne(userId);
      setUser(data);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load user";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createUser = useCallback(async (payload: CreateUserPayload) => {
    try {
      setError("");
      setIsLoading(true);
      const created = await userService.create(payload);
      setUsers((prev) => [created, ...prev]);
      return created;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to create user";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const inviteUser = useCallback(async (payload: InviteUserPayload) => {
    try {
      setError("");
      setIsLoading(true);
      const invited = await userService.invite(payload);
      setUsers((prev) => [invited, ...prev]);
      return invited;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to invite user";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const regenerateInvite = useCallback(
    async (userId: string, payload: RegenerateInvitePayload = {}) => {
      try {
        setError("");
        setIsLoading(true);
        const updated = await userService.regenerateInvite(userId, payload);

        setUsers((prev) =>
          prev.map((item) => (item.id === userId ? updated : item)),
        );

        if (user?.id === userId) {
          setUser(updated);
        }

        return updated;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to regenerate invite";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [user?.id],
  );

  const updateMe = useCallback(async (payload: UpdateUserPayload) => {
    try {
      setError("");
      setIsLoading(true);
      const updated = await userService.updateMe(payload);
      setUser(updated);
      setUsers((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      );
      return updated;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update profile";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const changeMyPassword = useCallback(
    async (payload: ChangeMyPasswordPayload) => {
      try {
        setError("");
        setIsLoading(true);
        return await userService.changeMyPassword(payload);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to change password";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const updateUser = useCallback(async (userId: string, payload: UpdateUserPayload) => {
    try {
      setError("");
      setIsLoading(true);
      const updated = await userService.update(userId, payload);

      setUsers((prev) =>
        prev.map((item) => (item.id === userId ? updated : item)),
      );

      if (user?.id === userId) {
        setUser(updated);
      }

      return updated;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update user";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  const updateUserStatus = useCallback(
    async (userId: string, payload: UpdateUserStatusPayload) => {
      try {
        setError("");
        setIsLoading(true);
        const updated = await userService.updateStatus(userId, payload);

        setUsers((prev) =>
          prev.map((item) => (item.id === userId ? updated : item)),
        );

        if (user?.id === userId) {
          setUser(updated);
        }

        return updated;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to update user status";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [user?.id],
  );

  const changeUserPassword = useCallback(
    async (userId: string, payload: ChangeUserPasswordPayload) => {
      try {
        setError("");
        setIsLoading(true);
        const updated = await userService.changePassword(userId, payload);

        setUsers((prev) =>
          prev.map((item) => (item.id === userId ? updated : item)),
        );

        if (user?.id === userId) {
          setUser(updated);
        }

        return updated;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to change user password";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [user?.id],
  );

  const assignSystemRole = useCallback(
    async (userId: string, payload: AssignSystemRolePayload) => {
      try {
        setError("");
        setIsLoading(true);
        const result = await userService.assignSystemRole(userId, payload);

        try {
          const refreshed = await userService.findOne(userId);

          setUsers((prev) =>
            prev.map((item) => (item.id === userId ? refreshed : item)),
          );

          if (user?.id === userId) {
            setUser(refreshed);
          }

          return refreshed;
        } catch {
          return result;
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to assign system role";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [user?.id],
  );

  const revokeSessions = useCallback(async (userId: string) => {
    try {
      setError("");
      setIsLoading(true);
      return await userService.revokeSessions(userId);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to revoke sessions";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    users,
    user,
    isLoading,
    error,
    clearError,
    loadUsers,
    loadMe,
    loadUser,
    createUser,
    inviteUser,
    regenerateInvite,
    updateMe,
    changeMyPassword,
    updateUser,
    updateUserStatus,
    changeUserPassword,
    assignSystemRole,
    revokeSessions,
  };
}