import type { UserData } from "./auth.api";
import type { UserRole, UserType } from "./auth.constants";

/**
 * UI-layer user — what components and stores work with after normalisation.
 */
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  is_active: boolean;    // normalised from 0 | 1
  role?: UserRole;
  type?: UserType;
}

/** Map API UserData → UI AuthUser */
export function toAuthUser(apiUser: UserData): AuthUser {
  return {
    id:         apiUser.id,
    name:       apiUser.name,
    email:      apiUser.email,
    phone:      apiUser.phone,
    avatar_url: apiUser.avatar_url,
    is_active:  apiUser.is_active === 1,
    role:       apiUser.role,
    type:       apiUser.type,
  };
}

/**
 * Decoded JWT payload.
 * Actual token: { sub, email, iat, exp }
 * role / type are optional — may be added later.
 */
export interface DecodedToken {
  sub: string;     // UUID — maps to UserData.id
  email: string;
  iat: number;
  exp: number;
  role?: UserRole;
  type?: UserType;
}