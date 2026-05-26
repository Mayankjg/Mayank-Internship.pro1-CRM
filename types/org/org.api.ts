import type { OrgRole } from "./org.constants";

/**
 * Shapes of the `data` field inside ApiResponse<T> for org endpoints.
 */

// ─── Organization entity ──────────────────────────────────────────────────────

export interface OrganizationData {
  id: string;
  name: string;
  slug: string;               // used in org URL  e.g. "acme-solutions"
  industry: string | null;
  created_at: string;
  updated_at?: string;
}

// ─── User ↔ Org membership row (user_organization_roles table) ───────────────

export interface UserOrgRole {
  user_id: string;
  org_id: string;
  role: OrgRole;
  joined_at: string;
}

// ─── POST /v1/org  (create) → data ───────────────────────────────────────────

export interface CreateOrgData {
  organization: OrganizationData;
  membership: UserOrgRole;     // creator is added as ADMIN automatically
}

// ─── POST /v1/org/join  (join via invite) → data ─────────────────────────────

export interface JoinOrgData {
  organization: OrganizationData;
  membership: UserOrgRole;
}

// ─── GET /v1/org/me  (current user's org) → data ─────────────────────────────

export interface MyOrgData {
  organization: OrganizationData;
  membership: UserOrgRole;
}