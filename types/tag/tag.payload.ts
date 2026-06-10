/**
 * Request payload types for Tag endpoints.
 */

// ─── Query params for GET /tags ───────────────────────────────────────────────

export interface ListTagsParams {
  page?:       number;
  limit?:      number;
  search?:     string;
  sort_by?:    string;        // e.g. "name" | "created_at"
  sort_order?: "asc" | "desc";
}

// ─── POST /v1/organizations/:orgId/tags/ ─────────────────────────────────────

export interface CreateTagPayload {
  name:         string;
  slug:         string;
  color?:       string;
  description?: string;
}

// ─── PATCH /v1/organizations/:orgId/tags/:id ─────────────────────────────────

export interface UpdateTagPayload {
  name?:        string;
  description?: string;
  color?:       string;
}