/**
 * Request payload types for Tag endpoints.
 */

// ─── POST /v1/organizations/:orgId/tags/ ─────────────────────────────────────

export interface CreateTagPayload {
  name:        string;
  slug:        string;
  color?:      string;
  description?: string;
}