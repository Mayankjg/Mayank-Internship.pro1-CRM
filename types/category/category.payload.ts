/**
 * Request payload types for Category endpoints.
 */

// ─── POST /v1/organizations/:orgId/categories ─────────────────────────────────

export interface CreateCategoryPayload {
  name: string;
  slug: string;
  parent_id?: string | null;    // omit or null for root category
  description?: string;
  color?: string;
  image_url?: string;
  sort_order?: number;
  is_active?: boolean;          // sent as boolean; server stores as 0 | 1
}

// ─── PUT /v1/organizations/:orgId/categories/:id ──────────────────────────────

export interface UpdateCategoryPayload extends Partial<CreateCategoryPayload> {}