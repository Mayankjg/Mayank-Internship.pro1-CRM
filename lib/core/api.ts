import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig,
} from "axios";
import { API_ENDPOINTS } from "./endpoints";
import { decodeAccessToken, isTokenValid } from "../utils/jwt-utils";
import { useAuthStore } from "@/stores/auth-store";
import {
  setCookie,
  deleteCookie,
  getCookie,
  COOKIE_NAMES,
} from "../utils/cookie-utils";

// ─── Extend Axios types so we never need `as any` ────────────────────────────

declare module "axios" {
  // Covers the request interceptor parameter (InternalAxiosRequestConfig)
  interface InternalAxiosRequestConfig {
    skipAuth?: boolean;
    _retry?: boolean;
  }
  // Covers api.post() / api.get() config argument (AxiosRequestConfig)
  interface AxiosRequestConfig {
    skipAuth?: boolean;
    _retry?: boolean;
  }
}

// ─── Config ───────────────────────────────────────────────────────────────────

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000";
const REFRESH_BUFFER_MS = 30 * 1_000; // refresh 30s before expiry

// ─── Axios instance ───────────────────────────────────────────────────────────

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true, // sends HttpOnly refresh-token cookie automatically
  headers: { 'ngrok-skip-browser-warning': 'true', "Content-Type": "application/json" },
});

// ─── Internal state ───────────────────────────────────────────────────────────

let currentToken: string | null = null;
let isRefreshing = false;
let isLoggingOut = false;
let logoutAbortController: AbortController | null = null;
let refreshTimer: ReturnType<typeof setTimeout> | null = null;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}> = [];

// ─── Queue helpers ────────────────────────────────────────────────────────────

function processQueue(error: unknown, token: string | null = null) {
  failedQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token!)));
  failedQueue = [];
}

// ─── Core refresh ─────────────────────────────────────────────────────────────

async function doRefreshToken(): Promise<string> {
  if (isLoggingOut) {
    throw new Error("[Auth] Refresh skipped – logout in progress");
  }

  // If a refresh is already running, queue and wait for it
  if (isRefreshing) {
    return new Promise<string>((resolve, reject) => {
      failedQueue.push({ resolve, reject });
    });
  }

  isRefreshing = true;

  try {
    // HttpOnly refresh token cookie is sent automatically by the browser
    const response = await api.post(API_ENDPOINTS.AUTH.REFRESH, undefined, {
      skipAuth: true,
    });

    // ✅ Server returns ApiResponse<RefreshData>:
    //    { success, message, data: { accessToken } }
    //    accessToken is at response.data.data.accessToken — NOT response.data.accessToken
    const newToken: string | undefined = response.data?.data?.accessToken;

    if (!newToken) {
      throw new Error("[Auth] Refresh response missing accessToken");
    }

    setCurrentToken(newToken);

    // Sync role/type into the auth store from the new token
    const decoded = decodeAccessToken(newToken);
    if (decoded) {
      const { setUserRole, setUserType } = useAuthStore.getState();
      setUserRole(decoded.role ?? null);   // ✅ undefined → null
      setUserType(decoded.type ?? null);   // ✅ undefined → null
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

// ─── Proactive refresh timer ──────────────────────────────────────────────────

function scheduleTokenRefresh(token: string) {
  if (refreshTimer !== null) {
    clearTimeout(refreshTimer);
    refreshTimer = null;
  }

  const decoded = decodeAccessToken(token);
  if (!decoded?.exp) return;

  const msUntilRefresh = decoded.exp * 1_000 - Date.now() - REFRESH_BUFFER_MS;

  if (msUntilRefresh <= 0) {
    doRefreshToken().catch(() => {});
    return;
  }

  refreshTimer = setTimeout(() => {
    refreshTimer = null;
    doRefreshToken().catch(() => {});
  }, msUntilRefresh);
}

// ─── Public token helpers ─────────────────────────────────────────────────────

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
  // In-memory token is still valid — use it
  if (currentToken) {
    if (isTokenValid(currentToken)) return currentToken;
    currentToken = null;
  }

  // Fall back to cookie (survives page refreshes)
  if (typeof window !== "undefined") {
    const cookieToken = getCookie(COOKIE_NAMES.AUTH_TOKEN);
    if (cookieToken && isTokenValid(cookieToken)) {
      currentToken = cookieToken;
      return cookieToken;
    }
  }

  return null;
}

// ─── Request interceptor ──────────────────────────────────────────────────────

api.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  // Skip auth header for public endpoints (login, register, refresh…)
  if (config.skipAuth) return config;

  // Attach abort signal so in-flight requests can be cancelled on logout
  if (isLoggingOut && logoutAbortController) {
    config.signal = logoutAbortController.signal;
  }

  if (typeof window !== "undefined") {
    const rawToken = currentToken ?? getCookie(COOKIE_NAMES.AUTH_TOKEN);

    if (rawToken) {
      const onAuthPage = ["/login", "/register", "/forgot-password"].some((p) =>
        window.location.pathname.includes(p)
      );

      // Token expired and we're not on an auth page — proactively refresh
      if (!isTokenValid(rawToken) && !isLoggingOut && !onAuthPage) {
        try {
          const freshToken = await doRefreshToken();
          config.headers.Authorization = `Bearer ${freshToken}`;
          return config;
        } catch {
          return config;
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

// ─── Response interceptor — reactive 401 refresh ─────────────────────────────

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig;

    const isAuthEndpoint = [
      "/login",
      "/register",
      "/forgot-password",
      "/logout",
      "/refresh",
    ].some((path) => original?.url?.includes(path));

    // Don't retry for these cases
    if (original?.skipAuth)                                  return Promise.reject(error);
    if (axios.isCancel(error) || error.name === "CanceledError") return Promise.reject(error);
    if (isLoggingOut)                                        return Promise.reject(error);

    if (typeof window !== "undefined") {
      const onAuthPage = ["/login", "/register", "/forgot-password"].some((p) =>
        window.location.pathname.includes(p)
      );
      if (onAuthPage) return Promise.reject(error);
    }

    // 401 on a protected endpoint — try to refresh once
    if (error.response?.status === 401 && !isAuthEndpoint && !original._retry) {
      original._retry = true;

      // Another refresh is already running — queue this request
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

// ─── Logout helpers ───────────────────────────────────────────────────────────

export function setLoggingOut(value: boolean) {
  isLoggingOut = value;

  if (value) {
    // Cancel proactive refresh timer immediately
    if (refreshTimer !== null) {
      clearTimeout(refreshTimer);
      refreshTimer = null;
    }
    // Create a controller to abort all in-flight non-logout requests
    logoutAbortController = new AbortController();
  } else {
    // Logout done — abort any stragglers and clean up
    if (logoutAbortController) {
      logoutAbortController.abort();
      logoutAbortController = null;
    }
  }
}

export default api;