import { jwtDecode } from 'jwt-decode';
import { getCookie, COOKIE_NAMES } from './cookie-utils';

// Token expiry buffer (30 seconds)
const EXPIRY_BUFFER_MS = 30 * 1000;

export interface TokenPayload {
  sub?: string;
  id?: number | string;
  customer_id?: number;
  role: 'agent' | 'admin' | 'manager' | 'owner';
  type: 'subuser' | 'customer';
  iat: number;
  exp: number;
}

/**
 * Decode JWT access token
 */
export function decodeAccessToken(token: string): TokenPayload | null {
  try {
    return jwtDecode<TokenPayload>(token);
  } catch {
    return null;
  }
}

/**
 * Get access token from cookie
 */
export function getTokenFromCookie(): string | null {
  return getCookie(COOKIE_NAMES.AUTH_TOKEN);
}

/**
 * Get decoded token payload from cookie
 */
export function getDecodedToken(): TokenPayload | null {
  const token = getTokenFromCookie();
  if (!token) return null;
  return decodeAccessToken(token);
}

/**
 * Check if token is expired
 */
export function isTokenExpired(token: string): boolean {
  const decoded = decodeAccessToken(token);
  if (!decoded || !decoded.exp) return true;
  
  return decoded.exp * 1000 < Date.now();
}

/**
 * Check if token is valid (exists and not expired)
 */
export function isTokenValid(token: string): boolean {
  const decoded = decodeAccessToken(token);
  if (!decoded || !decoded.exp) return false;
  
  return decoded.exp * 1000 - EXPIRY_BUFFER_MS > Date.now();
}

/**
 * Get valid token from cookie
 */
export function getValidToken(): string | null {
  const token = getTokenFromCookie();
  if (!token) return null;
  
  if (!isTokenValid(token)) return null;
  
  return token;
}

/**
 * Get user role from token
 */
export function getUserRole(): TokenPayload['role'] | null {
  const decoded = getDecodedToken();
  return decoded?.role || null;
}

/**
 * Get user type from token
 */
export function getUserType(): TokenPayload['type'] | null {
  const decoded = getDecodedToken();
  return decoded?.type || null;
}

