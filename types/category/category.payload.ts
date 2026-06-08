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