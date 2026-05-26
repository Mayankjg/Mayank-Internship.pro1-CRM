import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type { LoginPayload, RegisterPayload, LoginData } from "@/types";

export type { LoginPayload, RegisterPayload, LoginData } from "@/types";

export type LoginResponse = ApiResponse<LoginData>;
export type RegisterResponse = ApiResponse<null>;

export const authService = {
  login: (credentials: LoginPayload) =>
    api.post<LoginResponse>(API_ENDPOINTS.AUTH.LOGIN, credentials),

  register: (payload: RegisterPayload) =>
    api.post<RegisterResponse>(API_ENDPOINTS.AUTH.REGISTER, payload),

  logout: () =>
    api.post<ApiResponse<null>>(API_ENDPOINTS.AUTH.LOGOUT),

  refresh: () =>
    api.post<ApiResponse<{ accessToken: string }>>(
      API_ENDPOINTS.AUTH.REFRESH
    ),

  forgotPassword: (email: string) =>
    api.post<ApiResponse<null>>(
      API_ENDPOINTS.AUTH.FORGOT_PASSWORD,
      { email }
    ),

  verifyOtp: (payload: { email: string; otp: string }) =>
    api.post<ApiResponse<null>>(
      API_ENDPOINTS.AUTH.VERIFY_OTP,
      payload
    ),

  resetPassword: (payload: { email: string; otp: string; newPassword: string }) =>
    api.post<ApiResponse<null>>(
      API_ENDPOINTS.AUTH.RESET_PASSWORD,
      payload
    ),
};
