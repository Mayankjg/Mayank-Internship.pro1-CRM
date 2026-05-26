/**
 * Auth Constants
 */

export const AUTH_STATUS = {
  UNAUTHENTICATED: "unauthenticated",
  AUTHENTICATED:   "authenticated",
} as const;

export type AuthStatus = (typeof AUTH_STATUS)[keyof typeof AUTH_STATUS];

export const USER_ROLE = {
  AGENT:   "agent",
  ADMIN:   "admin",
  MANAGER: "manager",
  OWNER:   "owner",
} as const;

export type UserRole = (typeof USER_ROLE)[keyof typeof USER_ROLE];

export const USER_TYPE = {
  SUBUSER:  "subuser",
  CUSTOMER: "customer",
} as const;

export type UserType = (typeof USER_TYPE)[keyof typeof USER_TYPE];