export const API_ENDPOINTS = {
  AUTH: {
    LOGIN:          "/api/v1/auth/login",
    LOGOUT:         "/api/v1/auth/logout",
    REGISTER:       "/api/v1/auth/register",
    REFRESH:        "/api/v1/auth/refresh",
    ME:             "/api/v1/auth/me",
    FORGOT_PASSWORD:"/api/v1/auth/forgot-password",
    VERIFY_OTP:     "/api/v1/auth/verify-otp",
    RESET_PASSWORD: "/api/v1/auth/reset-password",
  },
  ORGANIZATIONS: {
    CREATE: "/api/v1/organizations/",           // POST - Create org
    MINE:   "/api/v1/organizations/mine",       // GET - Get my orgs
    BY_ID:  (id: string) => `/api/v1/organizations/${id}`, // GET - Get by ID
  },
} as const;