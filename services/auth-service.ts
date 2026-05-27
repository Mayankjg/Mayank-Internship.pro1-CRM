import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type {
  LoginPayload,
  RegisterPayload,
  ForgotPasswordPayload,
  VerifyOtpPayload,
  ResetPasswordPayload,
  LoginData,
  RegisterData,
  RefreshData,
  MeData,
  LogoutData,
  ForgotPasswordData,
  VerifyOtpData,
  ResetPasswordData,
} from "@/types";

// Re-export payloads so hooks import from the service layer only
export type {
  LoginPayload,
  RegisterPayload,
  ForgotPasswordPayload,
  VerifyOtpPayload,
  ResetPasswordPayload,
};

// Typed response aliases
export type LoginResponse          = ApiResponse<LoginData>;
export type RegisterResponse       = ApiResponse<RegisterData>;
export type RefreshResponse        = ApiResponse<RefreshData>;
export type MeResponse             = ApiResponse<MeData>;
export type LogoutResponse         = ApiResponse<LogoutData>;
export type ForgotPasswordResponse = ApiResponse<ForgotPasswordData>;
export type VerifyOtpResponse      = ApiResponse<VerifyOtpData>;
export type ResetPasswordResponse  = ApiResponse<ResetPasswordData>;

export const authService = {
  // POST /v1/auth/login
  // res.data → { success, message, data: { user, accessToken } }
  // refreshToken is set as HttpOnly cookie by the server — not in response body
  login: (credentials: LoginPayload) =>
    api.post<LoginResponse>(API_ENDPOINTS.AUTH.LOGIN, credentials),

  // POST /v1/auth/register
  // res.data → { success, message, data: { user } }
  register: (payload: RegisterPayload) =>
    api.post<RegisterResponse>(API_ENDPOINTS.AUTH.REGISTER, payload),

  // POST /v1/auth/logout
  // Clears the HttpOnly refresh token cookie server-side
  logout: () =>
    api.post<LogoutResponse>(API_ENDPOINTS.AUTH.LOGOUT),

  // POST /v1/auth/refresh
  // Cookie is sent automatically by the browser; returns new accessToken
  refresh: () =>
    api.post<RefreshResponse>(API_ENDPOINTS.AUTH.REFRESH),

  // GET /v1/auth/me
  me: () =>
    api.get<MeResponse>(API_ENDPOINTS.AUTH.ME),

  // POST /v1/auth/forgot-password
  forgotPassword: (payload: ForgotPasswordPayload) =>
    api.post<ForgotPasswordResponse>(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, payload),

  // POST /v1/auth/verify-otp
  verifyOtp: (payload: VerifyOtpPayload) =>
    api.post<VerifyOtpResponse>(API_ENDPOINTS.AUTH.VERIFY_OTP, payload),

  // POST /v1/auth/reset-password
  resetPassword: (payload: ResetPasswordPayload) =>
    api.post<ResetPasswordResponse>(API_ENDPOINTS.AUTH.RESET_PASSWORD, payload),
};