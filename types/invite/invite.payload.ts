/**
 * Request payload types for Invite / Join endpoints.
 */

// ─── POST /v1/organizations/:orgId/invite/email ───────────────────────────────

export interface SendEmailInvitePayload {
  email:      string;
  role:       string;
  team_id:    string;
  reports_to: string | null;
  message?:   string;
}

// ─── POST /v1/organizations/:orgId/invite/code ───────────────────────────────

export interface CreateInviteCodePayload {
  role:     string;
  max_uses: number | null;
}

// ─── POST /v1/organizations/join/code ────────────────────────────────────────
// Actual API field is `code` — not `inviteCode`

export interface JoinByCodePayload {
  code: string;
}

// ─── POST /v1/organizations/join/email ───────────────────────────────────────
// Actual API field is `token` — not `invitationToken`
// Also accepts optional user registration details when creating new account

export interface JoinByEmailPayload {
  token:     string;
  fullName?: string;  // was firstName + lastName — API uses a single fullName field
  password?: string;
  phone?:    string;
}
