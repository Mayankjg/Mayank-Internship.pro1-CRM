/**
 * Request payload types for Organization endpoints.
 */

// ─── Create new organization (Request) ────────────────────────────────────────

export interface CreateOrgPayload {
  name: string;
  slug: string;
  plan: string;
  website?: string;
  phone?: string;
  address?: string;
}

// ─── Join via email invitation token  (e.g. inv_9f3e8d2a7b...) ───────────────

export interface JoinByTokenPayload {
  invitationToken: string;
}

// ─── Join via short invite code ───────────────────────────────────────────────

export interface JoinByCodePayload {
  inviteCode: string;
}

// ─── Union — service accepts either form ─────────────────────────────────────

export type JoinOrgPayload = JoinByTokenPayload | JoinByCodePayload;