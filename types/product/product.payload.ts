/**
 * Request payload types for Product endpoints.
 */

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