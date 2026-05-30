import type { MemberData, MemberRoleData, MemberPermissionData } from "./member.api";

/**
 * UI-layer member — what components and stores work with.
 * No normalisation needed — server already returns booleans.
 */
export interface UIMember {
  membership_id:        string;
  membership_is_active: boolean;
  joined_at:            string;
  user: {
    id:         string;
    name:       string;
    email:      string;
    phone:      string | null;
    avatar_url: string | null;
    is_active:  boolean;
  };
  role:        MemberRoleData;
  permissions: MemberPermissionData[];  // ← updated
}

/** Map MemberData → UIMember */
export function toUIMember(member: MemberData): UIMember {
  return {
    membership_id:        member.membership_id,
    membership_is_active: member.membership_is_active,
    joined_at:            member.joined_at,
    user:                 member.user,
    role:                 member.role,
    permissions:          member.permissions,
  };
}

/** Check if a member has a specific permission key */
export function hasPermission(member: UIMember, key: string): boolean {
  return member.permissions.some((p) => p.key === key);
}