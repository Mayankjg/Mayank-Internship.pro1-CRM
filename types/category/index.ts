// ─── API response types ───────────────────────────────────────────────────────

export type {
  CategoryBase,
  CategoryData,
  CategoryChild,
  CategoryChildSlim,
  CategoryWithChildren,
  CategoryWithChildrenSlim,
  ListCategoriesData,
  GetCategoryData,
  CreateCategoryData,
  UpdateCategoryData,
  DeleteCategoryData,
} from "./category.api";

// ─── Request payload types ────────────────────────────────────────────────────

export type {
  ListCategoriesParams,
  CreateCategoryPayload,
  UpdateCategoryPayload,
} from "./category.payload";

// ─── UI types ─────────────────────────────────────────────────────────────────

export type {
  UICategoryBase,
  UICategory,
  UICategoryWithChildren,
  UICategoryWithChildrenSlim,
  UICategoryRow,
} from "./category.ui";

export {
  toUICategoryBase,
  toUICategory,
  toUICategoryWithChildren,
  toUICategoryWithChildrenSlim,
  flattenCategories,
} from "./category.ui";

// ─── Backward-compat aliases ──────────────────────────────────────────────────

/** @deprecated Use UICategory instead */
export type { UICategory as Category } from "./category.ui";