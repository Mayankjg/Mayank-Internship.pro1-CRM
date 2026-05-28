export type {
  CategoryData,
  CategoryWithChildren,
  ListCategoriesData,
  CreateCategoryData,
  GetCategoryData,
} from "./category.api";

export type {
  CreateCategoryPayload,
  UpdateCategoryPayload,
} from "./category.payload";

export type { UICategory, UICategoryWithChildren } from "./category.ui";
export { toUICategory, toUICategoryWithChildren } from "./category.ui";

// Alias for backward compatibility with components
export type { UICategory as Category } from "./category.ui";