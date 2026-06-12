import type { PaginationData } from "../common";

// ─── Shared base ─────────────────────────────────────────────────────────────

/** Fields every category object always has. */
export interface CategoryBase {
  id: string;
  name: string;
  slug: string;
  is_active: 0 | 1;
  sort_order: number;
}

// ─── Full category entity ─────────────────────────────────────────────────────

/** Full category row — returned by list, create, update. */
export interface CategoryData extends CategoryBase {
  organization_id: string;
  parent_id: string | null;
  description: string | null;
  color: string | null;
  image_url: string | null;
  created_at: string; // ISO-8601
  updated_at: string; // ISO-8601
}

// ─── Child shapes ─────────────────────────────────────────────────────────────

/**
 * Child item returned inside GET /categories (list).
 * Full CategoryData minus the `children` key — flat, not recursive.
 */
export type CategoryChild = CategoryData;

/**
 * Child item returned inside GET /categories/:id (get by id).
 * The API returns a REDUCED shape here — only these five fields.
 */
export interface CategoryChildSlim extends CategoryBase {
  // only id, name, slug, is_active, sort_order — no timestamps / org fields
}

// ─── Root category shapes ─────────────────────────────────────────────────────

/** Root category as returned by GET /categories list. Children are full rows. */
export interface CategoryWithChildren extends CategoryData {
  children: CategoryChild[];
}

/**
 * Root category as returned by GET /categories/:id.
 * Children are the slim shape (id, name, slug, is_active, sort_order only).
 */
export interface CategoryWithChildrenSlim extends CategoryData {
  children: CategoryChildSlim[];
}

// ─── Response data shapes ─────────────────────────────────────────────────────

/** GET /v1/organizations/:orgId/categories */
export interface ListCategoriesData {
  categories: CategoryWithChildren[];
  pagination: PaginationData;
}

/** GET /v1/organizations/:orgId/categories/:id */
export interface GetCategoryData {
  category: CategoryWithChildrenSlim;
}

/** POST /v1/organizations/:orgId/categories */
export interface CreateCategoryData {
  category: CategoryData; // no children on create
}

/** PUT /v1/organizations/:orgId/categories/:id */
export interface UpdateCategoryData {
  category: CategoryData; // no children on update
}

/** DELETE /v1/organizations/:orgId/categories/:id */
export interface DeleteCategoryData {
  // Most REST APIs return the deleted id or an empty object.
  // Adjust if your backend returns something different.
  id: string;
}