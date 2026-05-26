import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig,
  type AxiosRequestConfig,
} from "axios";
import { API_ENDPOINTS } from "./endpoints";
import { decodeAccessToken, isTokenValid } from "../utils/jwt-utils";
import { useAuthStore } from "@/stores/auth-store";
import {
  setCookie,
  deleteCookie,
  COOKIE_NAMES,
  getCookie,
} from "../utils/cookie-utils";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE || "http://localhost:3001";

const REFRESH_BUFFER_MS = 30 * 1_000;

export const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

// State
let currentToken: string | null = null;
let isRefreshing = false;
let isLoggingOut = false;
let logoutAbortController: AbortController | null = null;
let refreshTimer: ReturnType<typeof setTimeout> | null = null;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}> = [];

// Queue helpers
function processQueue(error: unknown, token: string | null = null) {
  failedQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token!)));
  failedQueue = [];
}

// Core refresh logic
async function doRefreshToken(): Promise<string> {
  if (isLoggingOut) {
    throw new Error("[Auth] Refresh skipped – logout in progress");
  }

  if (isRefreshing) {
    return new Promise<string>((resolve, reject) => {
      failedQueue.push({ resolve, reject });
    });
  }

  isRefreshing = true;

  try {
    const response = await api.post(
      API_ENDPOINTS.AUTH.REFRESH,
      undefined,
      { skipAuth: true } as AxiosRequestConfig
    );

    const newToken: string | undefined = response.data?.accessToken;
    if (!newToken) throw new Error("[Auth] Refresh response had no accessToken");

    setCurrentToken(newToken);

    const decoded = decodeAccessToken(newToken);
    if (decoded) {
      const { setUserRole, setUserType } = useAuthStore.getState();
      setUserRole(decoded.role);
      setUserType(decoded.type);
    }

    processQueue(null, newToken);
    return newToken;
  } catch (err) {
    processQueue(err, null);
    setCurrentToken(null);
    if (typeof window !== "undefined") window.location.href = "/login";
    throw err;
  } finally {
    isRefreshing = false;
  }
}

// Proactive-refresh timer
function scheduleTokenRefresh(token: string) {
  if (refreshTimer !== null) {
    clearTimeout(refreshTimer);
    refreshTimer = null;
  }

  const decoded = decodeAccessToken(token);
  if (!decoded?.exp) return;

  const msUntilRefresh =
    decoded.exp * 1_000 - Date.now() - REFRESH_BUFFER_MS;

  if (msUntilRefresh <= 0) {
    doRefreshToken().catch(() => {});
    return;
  }

  refreshTimer = setTimeout(() => {
    refreshTimer = null;
    doRefreshToken().catch(() => {});
  }, msUntilRefresh);
}

// Public token helpers
export function setCurrentToken(token: string | null) {
  if (refreshTimer !== null) {
    clearTimeout(refreshTimer);
    refreshTimer = null;
  }

  currentToken = token;

  if (token) {
    const decoded = decodeAccessToken(token);

    let maxAge: number | undefined;
    if (decoded?.exp) {
      const secondsRemaining = decoded.exp - Math.floor(Date.now() / 1_000);
      if (secondsRemaining > 0) maxAge = secondsRemaining;
    }

    setCookie(COOKIE_NAMES.AUTH_TOKEN, token, maxAge ? { maxAge } : {});

    if (typeof window !== "undefined") {
      scheduleTokenRefresh(token);
    }
  } else {
    deleteCookie(COOKIE_NAMES.AUTH_TOKEN);
  }
}

export function getCurrentToken(): string | null {
  if (currentToken) {
    if (isTokenValid(currentToken)) return currentToken;
    currentToken = null;
  }

  if (typeof window !== "undefined") {
    const cookieToken = getCookie(COOKIE_NAMES.AUTH_TOKEN);
    if (cookieToken && isTokenValid(cookieToken)) {
      currentToken = cookieToken;
      return cookieToken;
    }
  }

  return null;
}

// Request interceptor
api.interceptors.request.use(async (config) => {
  if ((config as any).skipAuth) return config;

  if (isLoggingOut && logoutAbortController) {
    config.signal = logoutAbortController.signal;
  }

  if (typeof window !== "undefined") {
    const rawToken = currentToken ?? getCookie(COOKIE_NAMES.AUTH_TOKEN);

    if (rawToken) {
      if (!isTokenValid(rawToken) && !isLoggingOut) {
        const onAuthPage = ["/login", "/register", "/forgot-password"].some(
          (p) => window.location.pathname.includes(p)
        );

        if (!onAuthPage) {
          try {
            const freshToken = await doRefreshToken();
            config.headers.Authorization = `Bearer ${freshToken}`;
            return config;
          } catch {
            return config;
          }
        }
      }

      const validToken = getCurrentToken();
      if (validToken) {
        config.headers.Authorization = `Bearer ${validToken}`;
      }
    }
  }

  return config;
});

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
      skipAuth?: boolean;
    };

    const isAuthEndpoint = [
      "/login",
      "/register",
      "/forgot-password",
      "/logout",
      "/refresh",
    ].some((path) => original?.url?.includes(path));

    if (original?.skipAuth) return Promise.reject(error);
    if (axios.isCancel(error) || (error as any).name === "CanceledError")
      return Promise.reject(error);
    if (isLoggingOut) return Promise.reject(error);

    if (typeof window !== "undefined") {
      const onAuthPage = ["/login", "/register", "/forgot-password"].some((p) =>
        window.location.pathname.includes(p)
      );
      if (onAuthPage) return Promise.reject(error);
    }

    if (
      error.response?.status === 401 &&
      !isAuthEndpoint &&
      !original._retry
    ) {
      original._retry = true;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (token) => {
              original.headers.Authorization = `Bearer ${token}`;
              resolve(api(original));
            },
            reject,
          });
        });
      }

      try {
        const newToken = await doRefreshToken();
        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      } catch (refreshErr) {
        return Promise.reject(refreshErr);
      }
    }

    return Promise.reject(error);
  }
);

// Logout helpers
export function setLoggingOut(value: boolean) {
  isLoggingOut = value;

  if (value) {
    if (refreshTimer !== null) {
      clearTimeout(refreshTimer);
      refreshTimer = null;
    }
    logoutAbortController = new AbortController();
  } else {
    if (logoutAbortController) {
      logoutAbortController.abort();
      logoutAbortController = null;
    }
  }
}

export default api;
