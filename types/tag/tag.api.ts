/**
 * Shapes of the `data` field inside ApiResponse<T> for tag endpoints.
 */

// ─── Tag entity (list) ────────────────────────────────────────────────────────
// usage_count is present in list response only

export interface TagData {
  id:              string;
  organization_id: string;
  name:            string;
  slug:            string;
  description:     string | null;
  color:           string | null;
  created_at:      string;
  usage_count:     number;      // only in list — tracks how many records use this tag
}

// ─── Tag entity (create) ──────────────────────────────────────────────────────
// Same as TagData but without usage_count — newly created tag has no usage yet

export interface CreatedTagData {
  id:              string;
  organization_id: string;
  name:            string;
  slug:            string;
  description:     string | null;
  color:           string | null;
  created_at:      string;
}

// ─── GET /v1/organizations/:orgId/tags/ → data ───────────────────────────────

export interface ListTagsData {
  tags: TagData[];
}

// ─── POST /v1/organizations/:orgId/tags/ → data ──────────────────────────────

export interface CreateTagData {
  tag: CreatedTagData;
}