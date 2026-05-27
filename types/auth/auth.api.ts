import type { UserRole, UserType } from "./auth.constants";

/**
 * Shapes of the `data` field inside ApiResponse<T>.
 * Match actual server responses exactly.
 */

// ─── Shared User (register / login / me) ─────────────────────────────────────

export interface UserData {
  id: string;             // UUID
  name: string;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  is_active: 0 | 1;
  created_at?: string;    // present in /register, absent in /login
  updated_at?: string;    // may appear in /me
  role?: UserRole;        // expected from /me
  type?: UserType;        // expected from /me
}

// ─── POST /v1/auth/register ──────────────────────────────────────────────────

export interface RegisterData {
  user: UserData;
}

// ─── POST /v1/auth/login ─────────────────────────────────────────────────────
// Access Token  → returned in JSON body (15 min)
// Refresh Token → stored as HttpOnly cookie, NOT in response body (7 days)

export interface LoginData {
  user: UserData;
  accessToken: string;
  // refreshToken is NOT here — it is set as an HttpOnly cookie by the server
}

// ─── POST /v1/auth/refresh ───────────────────────────────────────────────────
// Refresh token is sent automatically via cookie; new accessToken returned here

export interface RefreshData {
  accessToken: string;
}

// ─── GET /v1/auth/me ─────────────────────────────────────────────────────────

export interface MeData {
  user: UserData;
}

// ─── POST /v1/auth/logout ────────────────────────────────────────────────────
// Server clears the HttpOnly refresh-token cookie; no data payload expected

export type LogoutData = Record<string, never>;

// ─── POST /v1/auth/forgot-password ───────────────────────────────────────────
// Server sends an OTP to the provided email; no sensitive data returned

export type ForgotPasswordData = Record<string, never>;

// ─── POST /v1/auth/verify-otp ────────────────────────────────────────────────
// Server validates the OTP; no extra data returned beyond success + message

export type VerifyOtpData = Record<string, never>;

// ─── POST /v1/auth/reset-password ────────────────────────────────────────────
// Server resets the password; no extra data returned beyond success + message

export type ResetPasswordData = Record<string, never>;