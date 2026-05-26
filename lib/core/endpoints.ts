export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/api/v1/auth/login",
    LOGOUT: "/api/v1/auth/logout",
    REGISTER: "/api/v1/auth/register",
    REFRESH: "/api/v1/auth/refresh",
    FORGOT_PASSWORD: "/api/v1/auth/forgot-password",
    VERIFY_OTP: "/api/v1/auth/verify-otp",
    RESET_PASSWORD: "/api/v1/auth/reset-password",
  },
  // Add more endpoints as needed
} as const;
