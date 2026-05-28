// ─── Base category entity ─────────────────────────────────────────────────────
// Shape of child items — no children field

export interface CategoryData {
  id: string;
  organization_id: string;
  parent_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  color: string | null;
  image_url: string | null;
  is_active: 0 | 1;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

// ─── Root category with children ─────────────────────────────────────────────
// children are flat CategoryData — they do NOT have their own children field

export interface CategoryWithChildren extends CategoryData {
  children: CategoryData[];   // flat array, NOT recursive
}

// ─── GET /v1/organizations/:orgId/categories → data ──────────────────────────

export interface ListCategoriesData {
  categories: CategoryWithChildren[];
}

// ─── POST /v1/organizations/:orgId/categories → data ─────────────────────────

export interface CreateCategoryData {
  category: CategoryData;
}

// ─── GET /v1/organizations/:orgId/categories/:id → data ──────────────────────

export interface GetCategoryData {
  category: CategoryWithChildren;
}