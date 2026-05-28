/**
 * Shared types used across multiple API endpoints.
 */

// ─── Pagination ───────────────────────────────────────────────────────────────

export interface PaginationData {
  total:       number;
  page:        number;
  limit:       number;
  total_pages: number;
  has_next:    boolean;
  has_prev:    boolean;
}
