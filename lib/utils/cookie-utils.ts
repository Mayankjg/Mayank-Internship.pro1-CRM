/**
 * cookie-utils.ts
 * Cookie management utilities
 */

const IS_SECURE = process.env.NODE_ENV === "production";

export const COOKIE_NAMES = {
  AUTH_TOKEN: "auth_token",
  REFRESH_TOKEN: "refresh_token",
} as const;

export function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const entry = document.cookie
    .split(";")
    .map((c) => c.trim())
    .find((row) => row.startsWith(`${name}=`));
  if (!entry) return null;
  const value = entry.slice(`${name}=`.length);
  try { return decodeURIComponent(value); } catch { return value; }
}

export function setCookie(
  name: string,
  value: string,
  options: {
    maxAge?: number;
    path?: string;
    sameSite?: "Strict" | "Lax" | "None";
    secure?: boolean;
  } = {}
): void {
  if (typeof document === "undefined") return;
  const { maxAge, path = "/", sameSite = "Lax", secure = IS_SECURE } = options;
  let cookie = `${name}=${encodeURIComponent(value)}; path=${path}; SameSite=${sameSite}`;
  if (maxAge !== undefined) cookie += `; max-age=${maxAge}`;
  if (secure) cookie += "; Secure";
  document.cookie = cookie;
}

export function deleteCookie(
  name: string,
  options: { path?: string; domain?: string; sameSite?: "Strict" | "Lax" | "None"; secure?: boolean } = {}
): void {
  if (typeof document === "undefined") return;
  const { path = "/", domain, sameSite, secure } = options;
  let cookie = `${name}=; path=${path}; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
  if (sameSite) cookie += `; SameSite=${sameSite}`;
  if (domain) cookie += `; domain=${domain}`;
  if (secure === true) cookie += "; Secure";
  document.cookie = cookie;
}

export function hasCookie(name: string): boolean {
  return getCookie(name) !== null;
}
