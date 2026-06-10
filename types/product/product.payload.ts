/**
 * Request payload types for Product endpoints.
 */

// ─── Query params for GET /products ───────────────────────────────────────────

export interface ListProductsParams {
  page?:         number;
  limit?:        number;
  search?:       string;
  category_id?:  string;
  is_active?:    boolean;
  is_recurring?: boolean;
  sort_by?:      string;        // e.g. "name" | "price" | "created_at"
  sort_order?:   "asc" | "desc";
}

// ─── POST /v1/organizations/:orgId/products ───────────────────────────────────
// price and tax_rate sent as numbers; server stores and returns them as strings

export interface CreateProductPayload {
  name:          string;
  sku:           string;
  category_id?:  string | null;
  description?:  string;
  price:         number;
  currency?:     string;          // defaults to "USD" if omitted
  unit?:         string;
  tax_rate?:     number;
  is_recurring?: boolean;
  billing_cycle?: string;         // "monthly" | "yearly"
  trial_days?:   number;
  stock_qty?:    number | null;
  image_url?:    string;
  meta?:         Record<string, unknown>;
  is_active?:    boolean;
}

// ─── PUT /v1/organizations/:orgId/products/:id ────────────────────────────────
// All fields are optional for partial updates

export interface UpdateProductPayload {
  name?:          string;
  sku?:           string;
  category_id?:   string | null;
  description?:   string;
  price?:         number;
  currency?:      string;
  unit?:          string;
  tax_rate?:      number;
  is_recurring?:  boolean;
  billing_cycle?: string;
  trial_days?:    number;
  stock_qty?:     number | null;
  image_url?:     string;
  meta?:          Record<string, unknown>;
  is_active?:     boolean;
}