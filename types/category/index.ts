export interface Category {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
  description: string;
  color: string;
  image_url: string;
  sort_order: number;
  is_active: boolean;
  createdAt: string;
}

export type CategoryFormData = Pick<
  Category,
  "name" | "slug" | "parent_id" | "description" | "color" | "image_url" | "sort_order" | "is_active"
>;
