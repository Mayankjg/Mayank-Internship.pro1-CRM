// ─── Query params for GET /categories ─────────────────────────────────────────

export interface ListCategoriesParams {
  page?:       number;
  limit?:      number;
  search?:     string;
  parent_id?:  string;
  is_active?:  boolean;
  sort_by?:    string;        // e.g. "name" | "sort_order" | "created_at"
  sort_order?: "asc" | "desc";
}

// ─── POST /v1/organizations/:orgId/categories ─────────────────────────────────

export interface CreateCategoryPayload {
  name: string;
  slug: string;
  parent_id?: string | null; // omit or null for root category
  description?: string | null;
  color?: string | null;
  image_url?: string | null;
  sort_order?: number;
  is_active?: boolean; // sent as boolean; server stores/returns as 0 | 1
}

// ─── PUT /v1/organizations/:orgId/categories/:id ──────────────────────────────

/** All fields are optional — send only what you want to change. */
export interface UpdateCategoryPayload extends Partial<CreateCategoryPayload> {}