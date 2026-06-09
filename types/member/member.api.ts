/**
 * Shapes of the `data` field inside ApiResponse<T> for member endpoints.
 */

// ─── Permission item (member context — no id) ─────────────────────────────────

export interface MemberPermissionData {
  key:         string;    // e.g. "contacts:read", "leads:write"
  description: string;
}

// ─── Role object (nested inside member) ──────────────────────────────────────

export interface MemberRoleData {
  id:          string;
  name:        string;
  description: string;
}

// ─── User object (nested inside member) ──────────────────────────────────────

export interface MemberUserData {
  id:         string;
  name:       string;
  email:      string;
  phone:      string | null;
  avatar_url: string | null;
  is_active:  boolean;
}

// ─── Member item ──────────────────────────────────────────────────────────────

export interface MemberData {
  team_id:        string;       // was membership_id
  team_is_active: boolean;      // was membership_is_active
  joined_at:      string;
  user:           MemberUserData;
  role:           MemberRoleData;
  permissions:    MemberPermissionData[];
}

// ─── GET /v1/organizations/:orgId/members → data ─────────────────────────────

export interface ListMembersData {
  total_team: number;   // was total_members
  team:       MemberData[];  // was members
}