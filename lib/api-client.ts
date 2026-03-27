import {
  clearSession,
  getAccessToken,
  getStoredUser,
  setSession,
} from "@/lib/auth-storage";
import type { RefreshResponse } from "@/types/auth";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";

type RequestOptions = RequestInit & {
  auth?: boolean;
  retry?: boolean;
};

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: "POST",
          credentials: "include",
        });

        if (!response.ok) {
          clearSession();
          return null;
        }

        const data = (await response.json()) as RefreshResponse;

        const existingUser = getStoredUser();

        if (data.user) {
          setSession({ accessToken: data.accessToken }, data.user);
        } else if (existingUser) {
          setSession({ accessToken: data.accessToken }, existingUser);
        } else {
          clearSession();
          return null;
        }

        return data.accessToken;
      } catch {
        clearSession();
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }

  return refreshPromise;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { auth = false, retry = true, headers, ...rest } = options;

  const requestHeaders = new Headers(headers ?? {});
  const hasBody =
    rest.body !== undefined &&
    rest.body !== null &&
    !(rest.body instanceof FormData);

  if (hasBody && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }

  if (auth) {
    const accessToken = getAccessToken();
    if (accessToken) {
      requestHeaders.set("Authorization", `Bearer ${accessToken}`);
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: requestHeaders,
    credentials: "include",
  });

  if (response.status === 401 && auth && retry) {
    const nextToken = await refreshAccessToken();

    if (nextToken) {
      return apiRequest<T>(path, {
        ...options,
        retry: false,
      });
    }

    clearSession();
    throw new Error("Session expired. Please log in again.");
  }

  if (!response.ok) {
    let message = "Request failed";

    try {
      const errorBody = await response.json();
      message =
        errorBody?.message ||
        errorBody?.error ||
        errorBody?.details ||
        message;
    } catch {
      // ignore parse failures
    }

    throw new Error(message);
  }

  if (response.status === 204) {
    return null as T;
  }

  return response.json() as Promise<T>;
}

export async function logoutRequest() {
  try {
    await apiRequest<{ success: boolean }>("/auth/logout", {
      method: "POST",
      auth: true,
    });
  } finally {
    clearSession();
  }
}

export function getBootstrapUser() {
  return getStoredUser();
}