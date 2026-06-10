import type { PaginationData } from "@/types/common";

/**
 * Shapes of the `data` field inside ApiResponse<T> for product endpoints.
 */

// ─── Product entity ───────────────────────────────────────────────────────────
// price and tax_rate come back as strings from the server ("49.99", "18.00")
// category_name is embedded — present in both list and create response

export interface ProductData {
  id:              string;
  organization_id: string;
  category_id:     string | null;
  category_name:   string | null;   // denormalised — embedded by server
  sku:             string;
  name:            string;
  description:     string | null;
  price:           string;          // server returns as string e.g. "49.99"
  currency:        string;
  unit:            string | null;
  tax_rate:        string;          // server returns as string e.g. "18.00"
  is_recurring:    0 | 1;
  billing_cycle:   string | null;   // "monthly" | "yearly" | null
  trial_days:      number | null;
  stock_qty:       number | null;
  image_url:       string | null;
  meta:            Record<string, unknown> | null;
  is_active:       0 | 1;
  created_at:      string;
  updated_at:      string;
}

// ─── GET /v1/organizations/:orgId/products → data ────────────────────────────

export interface ListProductsData {
  products:   ProductData[];
  pagination: PaginationData;
}

// ─── POST /v1/organizations/:orgId/products → data ───────────────────────────

export interface CreateProductData {
  product: ProductData;
}

// ─── GET /v1/organizations/:orgId/products/:id → data ────────────────────────

export interface GetProductData {
  product: ProductData;
}

// ─── PUT /v1/organizations/:orgId/products/:id → data ────────────────────────

export interface UpdateProductData {
  product: ProductData;
}

// ─── DELETE /v1/organizations/:orgId/products/:id → data ─────────────────────

export interface DeleteProductData {
  message: string;
}