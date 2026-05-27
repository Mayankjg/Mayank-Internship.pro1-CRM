import type { OrgRole } from "./org.constants";

/**
 * Shapes of the `data` field inside ApiResponse<T> for org endpoints.
 */

// ─── Full Organization entity — POST /create, GET /:id ───────────────────────

export interface OrganizationData {
  id: string;
  name: string;
  slug: string;
  plan: string;
  logo_url: string | null;
  website: string | null;
  phone: string | null;
  address: string | null;
  is_active: 0 | 1;
  created_at: string;
  updated_at: string;
}

// ─── Org list item — GET /mine ────────────────────────────────────────────────
// Lighter shape: no website/phone/address; role + joined_at embedded directly

export interface OrgListItem {
  id: string;
  name: string;
  slug: string;
  plan: string;
  logo_url: string | null;
  is_active: 0 | 1;
  role: OrgRole;       // current user's role in this org
  joined_at: string;
}

// ─── User ↔ Org membership row ────────────────────────────────────────────────
// Used for future invite / join endpoints; not returned by create or /mine

export interface UserOrgRole {
  user_id: string;
  org_id: string;
  role: OrgRole;
  joined_at: string;
}

// ─── POST /v1/organizations/ (create) → data ─────────────────────────────────
// Server does NOT return membership in response; creator role handled server-side

export interface CreateOrgData {
  organization: OrganizationData;
}

// ─── GET /v1/organizations/mine → data ───────────────────────────────────────

export interface ListOrgsData {
  organizations: OrgListItem[];
}

// ─── GET /v1/organizations/:id → data ────────────────────────────────────────

export interface GetOrgData {
  organization: OrganizationData;
}

// ─── POST /v1/org/join (join via invite) → data ───────────────────────────────

export interface JoinOrgData {
  organization: OrganizationData;
  membership: UserOrgRole;
}