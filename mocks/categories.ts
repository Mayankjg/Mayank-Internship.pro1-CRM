import type { Category } from "@/types/category";

export const CATEGORY_COLORS = [
  "#ef4444", // red
  "#f97316", // orange
  "#f59e0b", // amber
  "#22c55e", // green
  "#06b6d4", // cyan
  "#3b82f6", // blue
  "#6366f1", // indigo
  "#8b5cf6", // violet
  "#ec4899", // pink
  "#64748b", // slate
];

export const sampleCategories: Category[] = [
  {
    id: "1",
    name: "Electronics",
    slug: "electronics",
    parent_id: null,
    description: "Category for electronic devices and accessories.",
    color: "#3b82f6",
    image_url: "https://example.com/images/electronics.jpg",
    sort_order: 1,
    is_active: true,
    createdAt: "2026-04-10T10:00:00Z",
  },
  {
    id: "2",
    name: "Smartphones",
    slug: "smartphones",
    parent_id: "1",
    description: "Mobile phones and accessories.",
    color: "#6366f1",
    image_url: "https://example.com/images/smartphones.jpg",
    sort_order: 2,
    is_active: true,
    createdAt: "2026-04-12T11:00:00Z",
  },
  {
    id: "3",
    name: "Clothing",
    slug: "clothing",
    parent_id: null,
    description: "Apparel and fashion items.",
    color: "#ec4899",
    image_url: "https://example.com/images/clothing.jpg",
    sort_order: 3,
    is_active: true,
    createdAt: "2026-04-15T12:00:00Z",
  },
  {
    id: "4",
    name: "Food & Beverages",
    slug: "food-beverages",
    parent_id: null,
    description: "Food items and drinks.",
    color: "#f97316",
    image_url: "https://example.com/images/food.jpg",
    sort_order: 4,
    is_active: true,
    createdAt: "2026-04-18T13:00:00Z",
  },
  {
    id: "5",
    name: "Home & Garden",
    slug: "home-garden",
    parent_id: null,
    description: "Home decor and gardening supplies.",
    color: "#22c55e",
    image_url: "https://example.com/images/home.jpg",
    sort_order: 5,
    is_active: true,
    createdAt: "2026-04-20T14:00:00Z",
  },
  {
    id: "6",
    name: "Sports",
    slug: "sports",
    parent_id: null,
    description: "Sports equipment and gear.",
    color: "#ef4444",
    image_url: "https://example.com/images/sports.jpg",
    sort_order: 6,
    is_active: false,
    createdAt: "2026-04-22T15:00:00Z",
  },
  {
    id: "7",
    name: "Books",
    slug: "books",
    parent_id: null,
    description: "Books and educational materials.",
    color: "#8b5cf6",
    image_url: "https://example.com/images/books.jpg",
    sort_order: 7,
    is_active: true,
    createdAt: "2026-04-25T16:00:00Z",
  },
  {
    id: "8",
    name: "Health & Beauty",
    slug: "health-beauty",
    parent_id: null,
    description: "Health and beauty products.",
    color: "#06b6d4",
    image_url: "https://example.com/images/health.jpg",
    sort_order: 8,
    is_active: false,
    createdAt: "2026-04-28T17:00:00Z",
  },
];
