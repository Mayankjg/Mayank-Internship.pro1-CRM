/**
 * Request payload types for Organization endpoints.
 */

// ─── Create new organization ──────────────────────────────────────────────────

export interface CreateOrgPayload {
  name: string;
  slug: string;
  plan: string;
  website?: string;
  phone?: string;
  address?: string;
}

// JoinByTokenPayload, JoinByCodePayload, JoinOrgPayload removed —
// replaced by JoinByEmailPayload and JoinByCodePayload in types/invite