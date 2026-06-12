import type { PaginationData } from "../common";

/**
 * Shapes of the `data` field inside ApiResponse<T> for tag endpoints.
 */

// ─── Tag entity (single) ──────────────────────────────────────────────────────
// Returned by: POST, PATCH, GET /tags/:id

export interface TagEntity {
  id:              string;
  organization_id: string;
  name:            string;
  slug:            string;
  description:     string | null;
  color:           string;
  created_at:      string;
}

// ─── Tag entity (list item) ───────────────────────────────────────────────────
// Extends TagEntity with usage_count — only present in list response

export interface TagListItem extends TagEntity {
  usage_count: number;
}

// ─── GET /v1/organizations/:orgId/tags/ → data ───────────────────────────────

export interface ListTagsData {
  tags:       TagListItem[];
  pagination: PaginationData;
}

// ─── POST /v1/organizations/:orgId/tags/ → data ──────────────────────────────

export interface CreateTagData {
  tag: TagEntity;
}

// ─── PATCH /v1/organizations/:orgId/tags/:id → data ──────────────────────────

export interface UpdateTagData {
  tag: TagEntity;
}

// ─── GET /v1/organizations/:orgId/tags/:id → data ────────────────────────────

export interface GetTagData {
  tag: TagEntity;
}

// ─── DELETE /v1/organizations/:orgId/tags/:id → data ─────────────────────────

export type DeleteTagData = Record<string, never>;