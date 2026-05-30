import type { OrganizationData } from "@/types/org/org.api";
import type { OrgRole } from "@/types/org/org.constants";

/**
 * Shapes of the `data` field inside ApiResponse<T> for invite/join endpoints.
 */

// ─── Invite code item — GET /invite/codes ────────────────────────────────────

export interface InviteCodeItem {
  code:       string;
  role:       OrgRole;
  expires_at: string;           // snake_case in list response
  use_count:  number;
  max_uses:   number | null;
  created_at: string;
}

// ─── GET /v1/organizations/:orgId/invite/codes → data ────────────────────────

export interface ListInviteCodesData {
  codes: InviteCodeItem[];
}

// ─── POST /v1/organizations/:orgId/invite/email → data ───────────────────────

export interface SendEmailInviteData {
  email:      string;
  expires_at: string;
  token:      string;
}

// ─── POST /v1/organizations/:orgId/invite/code → data ────────────────────────
// NOTE: server returns expiresAt (camelCase) here — inconsistent with list response

export interface CreateInviteCodeData {
  code:      string;
  role:      OrgRole;
  expiresAt: string;            // camelCase — API inconsistency, typed as-is
}

// ─── POST /v1/organizations/join/code → data ─────────────────────────────────
// No orgId in URL — global join endpoint
// Returns full organization; no membership in response

export interface JoinByCodeData {
  organization: OrganizationData;
}

// ─── POST /v1/organizations/join/email → data ────────────────────────────────
// No orgId in URL — global join endpoint
// Only failure case shown in API; success likely returns organization too

export interface JoinByEmailData {
  organization: OrganizationData;
}