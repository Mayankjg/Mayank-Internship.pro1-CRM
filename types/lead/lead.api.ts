import type { PaginationData } from "@/types/common";
import type { LeadStatus } from "./lead.constants";

/**
 * Shapes of the `data` field inside ApiResponse<T> for lead endpoints.
 */

// ─── Lead product item ────────────────────────────────────────────────────────
// Embedded in the update response only — not present in list or get by id

export interface LeadProductData {
  id:                  string;
  entity_type:         string;        // "lead"
  entity_id:           string;
  product_id:          string;
  product_name:        string;
  sku:                 string;
  unit_price_default:  string;        // server returns as string e.g. "49.99"
  currency:            string;
  billing_cycle:       string | null;
  is_recurring:        0 | 1;
  quantity:            string;        // server returns as string e.g. "1.00"
  override_price:      string | null; // server returns as string or null
  discount:            string | null; // server returns as string e.g. "10.00"
  note:                string | null;
  created_at:          string;
  total_price:         string;        // server returns as string e.g. "44.99"
}

// ─── Lead entity ──────────────────────────────────────────────────────────────
// Base shape — used by list, get by id, create responses (no products)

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
  score:            number | null;
  source:           string | null;
  budget:           string | null;    // server returns as string e.g. "15000.00"
  currency:         string | null;
  expected_close:   string | null;
  notes:            string | null;
  meta:             Record<string, unknown> | null;
  created_at:       string;
  updated_at:       string;
}

// ─── Lead with products ───────────────────────────────────────────────────────
// Extended shape returned by the update endpoint only

export interface LeadWithProductsData extends LeadData {
  products: LeadProductData[];
}

// ─── GET /v1/organizations/:orgId/leads → data ───────────────────────────────

export interface ListLeadsData {
  leads:      LeadData[];
  pagination: PaginationData;
}

// ─── GET /v1/organizations/:orgId/leads/:id → data ───────────────────────────

export interface GetLeadData {
  lead: LeadData;
}

// ─── POST /v1/organizations/:orgId/leads → data ──────────────────────────────

export interface CreateLeadData {
  lead: LeadData;
}

// ─── PATCH /v1/organizations/:orgId/leads/:id → data ─────────────────────────
// Update response includes embedded products array

export interface UpdateLeadData {
  lead: LeadWithProductsData;
}

// ─── Lead Dashboard ───────────────────────────────────────────────────────────

export interface LeadMetric {
  count:      number;
  change_pct: number | null;
  label:      string;
}

export interface LeadMetricWithRevenue extends LeadMetric {
  revenue: number;
}

export interface LeadAdminAction {
  unassigned_leads: number;
  not_contacted:    number;
  missed_followups: number;
}

export interface LeadDashboardData {
  total_leads:      LeadMetric;
  new_unassigned:   LeadMetric;
  todays_followups: LeadMetric;
  missed_followups: LeadMetric;
  hot_leads:        LeadMetric;
  demo_scheduled:   LeadMetric;
  won_this_month:   LeadMetricWithRevenue;
  closed_leads:     LeadMetric;
  admin_action:     LeadAdminAction;
}