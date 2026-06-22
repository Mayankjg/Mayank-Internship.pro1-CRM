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

// ─── Email invite sub-shapes ──────────────────────────────────────────────────

export interface InviteRoleItem {
  id:   string;
  name: OrgRole;                // "manager" | "sales" etc.
}

export interface InviteByUser {
  id:    string;
  name:  string;
  email: string;
}

export interface InviteUser {
  id:    string;
  name:  string;
  email: string;
  phone: string;
}

export interface InviteMembership {
  id:        string;
  is_active: boolean;
  joined_at: string;            // ISO date string
}

// ─── Email invite item — GET /invite/email ───────────────────────────────────

export interface InviteEmailItem {
  id:          string;
  email:        string;
  status:       "pending" | "accepted" | "expired";
  created_at:   string;         // ISO date string
  expires_at:   string;         // ISO date string
  accepted_at:  string | null;  // ISO date string — null if not accepted
  role:         InviteRoleItem;
  invited_by:   InviteByUser;
  user:         InviteUser | null;       // null if user hasn't joined yet
  membership:   InviteMembership | null; // null if user hasn't joined yet
}

// ─── GET /v1/organizations/:orgId/invite/codes → data ────────────────────────

export interface ListInviteCodesData {
  codes: InviteCodeItem[];
}

// ─── GET /v1/organizations/:orgId/invite/email → data ────────────────────────

export interface ListEmailInvitesData {
  total:   number;              // total count — no pagination envelope
  invites: InviteEmailItem[];
}

// ─── POST /v1/organizations/:orgId/invite/email → data ───────────────────────

export interface SendEmailInviteTeam {
  id:   string;
  name: string;
}

export interface SendEmailInviteData {
  email:      string;
  team:       SendEmailInviteTeam;
  reports_to: string;           // user ID of the manager this invitee reports to
  expires_at: string;           // ISO date string
  mail:       { message_id: string };
  token:      string;           // raw invite token
  accept_url: string;           // full join URL with token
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