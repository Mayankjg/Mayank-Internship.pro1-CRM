import type { OrganizationData } from "@/types/org/org.api";
import type { OrgRole } from "@/types/org/org.constants";

/**
 * Shapes of the `data` field inside ApiResponse<T> for invite/join endpoints.
 */

// ─── Invite code item — GET /invite/codes ────────────────────────────────────

export interface InviteCodeItem {
  code:       string;
  role:       OrgRole;
  expires_at: string;           // ISO date string
  use_count:  number;
  max_uses:   number | null;
  created_at: string;           // ISO date string
}

// ─── Email invite item — GET /invite/email ───────────────────────────────────

export interface InviteEmailItem {
  email:      string;
  role:       OrgRole;
  status:     string;           // e.g. "pending" | "accepted"
  created_at: string;           // ISO date string
  expires_at: string;           // ISO date string
}

// ─── GET /v1/organizations/:orgId/invite/codes → data ────────────────────────

export interface ListInviteCodesData {
  codes: InviteCodeItem[];
}

// ─── GET /v1/organizations/:orgId/invite/email → data ────────────────────────

export interface ListEmailInvitesData {
  invites: InviteEmailItem[];   // adjust key if backend returns a different field name
}

// ─── POST /v1/organizations/:orgId/invite/email → data ───────────────────────
// Confirmed response: { email, expires_at } — no token returned

export interface SendEmailInviteData {
  email:      string;
  expires_at: string;           // ISO date string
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

export interface JoinByCodeData {
  organization: OrganizationData;
}

// ─── POST /v1/organizations/join/email → data ────────────────────────────────
// No orgId in URL — global join endpoint

export interface JoinByEmailData {
  organization: OrganizationData;
}