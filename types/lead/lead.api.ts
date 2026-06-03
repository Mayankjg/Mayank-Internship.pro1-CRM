import type { PaginationData } from "@/types/common";
import type { LeadStatus } from "./lead.constants";

/**
 * Shapes of the `data` field inside ApiResponse<T> for lead endpoints.
 */

// ─── Lead product — LIST shape ────────────────────────────────────────────────

export interface LeadListProductData {
  entity_id:        string;
  product_id:       string;
  quantity:         string;
  unit_price:       string | null;
  discount:         string;
  note:             string | null;
  product_name:     string;
  product_sku:      string;
  catalogue_price:  string;
  product_currency: string;
}

// ─── Lead product — FULL shape ────────────────────────────────────────────────

export interface LeadProductData {
  id:                  string;
  entity_type:         string;
  entity_id:           string;
  product_id:          string;
  product_name:        string;
  sku:                 string;
  unit_price_default:  string;
  currency:            string;
  billing_cycle:       string | null;
  is_recurring:        0 | 1;
  quantity:            string;
  override_price:      string | null;
  discount:            string | null;
  note:                string | null;
  created_at:          string;
  total_price:         string;
}

// ─── Base lead entity ─────────────────────────────────────────────────────────
// Shared by all lead shapes — list, create, update, get-by-id

export interface LeadData {
  id:               string;
  organization_id:  string;
  contact_id:       string;
  contact_name:     string | null;
  contact_email:    string | null;
  contact_company:  string | null;
  assigned_to:      string | null;
  assigned_to_name: string | null;
  title:            string;
  status:           LeadStatus;
  priority:         string | null;    // server-computed e.g. "hot" | "warm" | "cold"
  score:            number | null;
  source:           string | null;
  budget:           string | null;
  currency:         string | null;
  expected_close:   string | null;
  notes:            string | null;
  meta:             Record<string, unknown> | null;
  created_at:       string;
  updated_at:       string;
}

// ─── Lead list item ───────────────────────────────────────────────────────────

export interface LeadListItem extends LeadData {
  products: LeadListProductData[];
}

// ─── Lead with full products ──────────────────────────────────────────────────
// Used by create and update responses

export interface LeadWithProductsData extends LeadData {
  products: LeadProductData[];
}

// ─── Lead detail ──────────────────────────────────────────────────────────────
// Used by GET /leads/:id — extends LeadWithProductsData with tags, activities
// tags and activities are empty arrays for now — shape will be typed when populated

export interface LeadDetailData extends LeadWithProductsData {
  tags:                Record<string, unknown>[];  // populated shape TBD
  activities:          Record<string, unknown>[];  // populated shape TBD
  activity_pagination: PaginationData;
}

// ─── Tab counts ───────────────────────────────────────────────────────────────

export interface LeadTabCounts {
  all:            number;
  new:            number;
  unassigned:     number;
  today:          number;
  missed:         number;
  hot:            number;
  demo_scheduled: number;
  won:            number;
  lost:           number;
}

// ─── GET /v1/organizations/:orgId/leads → data ───────────────────────────────

export interface ListLeadsData {
  leads:      LeadListItem[];
  pagination: PaginationData;
  tab_counts: LeadTabCounts;
  _scope:     string;
}

// ─── GET /v1/organizations/:orgId/leads/:id → data ───────────────────────────
// Returns full detail with tags, activities, activity_pagination

export interface GetLeadData {
  lead: LeadDetailData;
}

// ─── POST /v1/organizations/:orgId/leads → data ──────────────────────────────

export interface CreateLeadData {
  lead: LeadWithProductsData;
}

// ─── PATCH /v1/organizations/:orgId/leads/:id → data ─────────────────────────

export interface UpdateLeadData {
  lead: LeadWithProductsData;
}