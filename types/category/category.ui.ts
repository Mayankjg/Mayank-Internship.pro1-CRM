import type {
  CategoryBase,
  CategoryData,
  CategoryChild,
  CategoryChildSlim,
  CategoryWithChildren,
  CategoryWithChildrenSlim,
} from "./category.api";

// ─── UI base ──────────────────────────────────────────────────────────────────

/** Minimal UI shape shared by every category-like object. */
export interface UICategoryBase {
  id: string;
  name: string;
  slug: string;
  is_active: boolean; // normalised from 0 | 1
  sort_order: number;
}

// ─── Full UI category ─────────────────────────────────────────────────────────

/** Full UI category — mirrors CategoryData with is_active normalised. */
export interface UICategory extends UICategoryBase {
  organization_id: string;
  parent_id: string | null;
  description: string | null;
  color: string | null;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

// ─── UI category with children ────────────────────────────────────────────────

/**
 * Root category from the list endpoint.
 * Children are full UICategory rows.
 */
export interface UICategoryWithChildren extends UICategory {
  children: UICategory[];
}

/**
 * Root category from the get-by-id endpoint.
 * Children carry only the slim fields the API returns.
 */
export interface UICategoryWithChildrenSlim extends UICategory {
  children: UICategoryBase[];
}

// ─── Flat list helper ─────────────────────────────────────────────────────────

/**
 * A flattened row used for rendering tables (like the screenshot).
 * Every category — root or child — becomes one row, with an optional
 * parentName for display in the "Parent" column.
 */
export interface UICategoryRow extends UICategory {
  parentName: string | null; // null → show "—" in the table
}

// ─── Mappers ──────────────────────────────────────────────────────────────────

/** CategoryBase (slim child) → UICategoryBase */
export function toUICategoryBase(cat: CategoryBase): UICategoryBase {
  return {
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    is_active: cat.is_active === 1,
    sort_order: cat.sort_order,
  };
}

/** CategoryData (full row) → UICategory */
export function toUICategory(cat: CategoryData): UICategory {
  return {
    ...toUICategoryBase(cat),
    organization_id: cat.organization_id,
    parent_id: cat.parent_id,
    description: cat.description,
    color: cat.color,
    image_url: cat.image_url,
    created_at: cat.created_at,
    updated_at: cat.updated_at,
  };
}

/**
 * CategoryWithChildren (list endpoint root) → UICategoryWithChildren.
 * Children are full CategoryChild rows, so they map to UICategory.
 */
export function toUICategoryWithChildren(
  cat: CategoryWithChildren
): UICategoryWithChildren {
  return {
    ...toUICategory(cat),
    children: cat.children.map(toUICategory),
  };
}

/**
 * CategoryWithChildrenSlim (get-by-id root) → UICategoryWithChildrenSlim.
 * Children are slim, so they map to UICategoryBase.
 */
export function toUICategoryWithChildrenSlim(
  cat: CategoryWithChildrenSlim
): UICategoryWithChildrenSlim {
  return {
    ...toUICategory(cat),
    children: cat.children.map(toUICategoryBase),
  };
}

/**
 * Flatten a list of CategoryWithChildren into UICategoryRow[].
 *
 * Produces one row per category in the same order the API returns them
 * (parent first, then its children), which matches the table in the screenshot.
 *
 * @example
 * const rows = flattenCategories(data.categories);
 */
export function flattenCategories(
  categories: CategoryWithChildren[]
): UICategoryRow[] {
  const rows: UICategoryRow[] = [];

  for (const cat of categories) {
    // Root row — parent column shows "—"
    rows.push({ ...toUICategory(cat), parentName: null });

    // Child rows — parent column shows the parent's name
    for (const child of cat.children) {
      rows.push({ ...toUICategory(child), parentName: cat.name });
    }
  }

  return rows;
}