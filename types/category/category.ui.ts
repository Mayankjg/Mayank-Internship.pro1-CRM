import type { CategoryData, CategoryWithChildren } from "./category.api";

export interface UICategory {
  id: string;
  organization_id: string;
  parent_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  color: string | null;
  image_url: string | null;
  is_active: boolean;         // normalised from 0 | 1
  sort_order: number;
}

// UI shape for root categories that carry a flat children list
export interface UICategoryWithChildren extends UICategory {
  children: UICategory[];     // flat — mirrors API shape
}

/** Map flat CategoryData (child item or create response) → UICategory */
export function toUICategory(cat: CategoryData): UICategory {
  return {
    id:              cat.id,
    organization_id: cat.organization_id,
    parent_id:       cat.parent_id,
    name:            cat.name,
    slug:            cat.slug,
    description:     cat.description,
    color:           cat.color,
    image_url:       cat.image_url,
    is_active:       cat.is_active === 1,
    sort_order:      cat.sort_order,
  };
}

/** Map CategoryWithChildren (list / get by id) → UICategoryWithChildren */
export function toUICategoryWithChildren(cat: CategoryWithChildren): UICategoryWithChildren {
  return {
    ...toUICategory(cat),
    children: cat.children.map(toUICategory),   // flat map, not recursive
  };
}