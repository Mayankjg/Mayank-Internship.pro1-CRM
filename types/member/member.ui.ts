import type { MemberData, MemberRoleData, MemberPermissionData } from "./member.api";

/**
 * UI-layer member — what components and stores work with.
 * No normalisation needed — server already returns booleans.
 */
export interface UIMember {
  team_id:        string;
  team_is_active: boolean;
  joined_at:      string;
  user: {
    id:         string;
    name:       string;
    email:      string;
    phone:      string | null
    avatar_url: string | null;
    is_active:  boolean;
  };
  role:        MemberRoleData;
  permissions: MemberPermissionData[];
}




/** Map MemberData → UIMember */
export function toUIMember(member: MemberData): UIMember {
  return {
    team_id:        member.team_id,
    team_is_active: member.team_is_active,
    joined_at:      member.joined_at,
    user:           member.user,
    role:           member.role,
    permissions:    member.permissions,
  };
}

/** Check if a member has a specific permission key */
export function hasPermission(member: UIMember, key: string): boolean {
  return member.permissions.some((p) => p.key === key);
}