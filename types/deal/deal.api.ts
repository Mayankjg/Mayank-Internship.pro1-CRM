import type { PaginationData } from "@/types/common";
import type { DealStage } from "./deal.constants";

// ─── Deal product ─────────────────────────────────────────────────────────────

export interface DealProductData {
  id:                  string;
  entity_type:         string;
  entity_id:           string;
  product_id:          string;
  product_name:        string;
  sku:                 string;
  unit_price_default:  string;
  currency:            string;
  billing_cycle:       string;
  is_recurring:        0 | 1;
  quantity:            string;
  override_price:      string | null;
  discount:            string;
  note:                string | null;
  created_at:          string;
  total_price:         string;
}

export interface DealTagData {
  id:    string;
  name:  string;
  color: string;
}

// ─── Base deal entity ─────────────────────────────────────────────────────────

export interface DealData {
  id:               string;
  organization_id:  string;
  lead_id:          string | null;
  lead_title:       string | null;
  assigned_to:      string | null;
  assigned_to_name: string | null;
  contact_id:       string | null;
  contact_name:     string | null;
  contact_email:    string | null;
  contact_phone:    string | null;
  contact_company:  string | null;
  contact_address?: string | null;
  contact_website?: string | null;
  title:            string;
  stage:            DealStage;
  value:            string;           // server returns as string e.g. "10399.99"
  currency:         string;
  probability:      number;
  close_date:       string | null;
  won_at:           string | null;
  lost_at:          string | null;
  lost_reason:      string | null;
  priority?:         string | null;
  notes:            string | null;
  meta:             Record<string, string> | null;
  created_at:       string;
  updated_at:       string;
  products:         DealProductData[];
  tags?:             DealTagData[];
}

// ─── Tab counts ─────────────────────────────────────────────────────────────

export interface DealTabCounts {
  all:         number;
  new:         number;
  proposal:    number;
  negotiation: number;
  won:         number;
  lost:        number;
}

// ─── GET /v1/organizations/:orgId/deals → data ───────────────────────────────

export interface ListDealsData {
  deals:      DealData[];
  pagination: PaginationData;
  tab_counts: DealTabCounts;
  _scope?:    string;
}

// ─── GET /v1/organizations/:orgId/deals/:id → data ───────────────────────────

export interface GetDealData {
  deal: DealData;
}

// ─── POST /v1/organizations/:orgId/deals → data ──────────────────────────────

export interface CreateDealData {
  deal: DealData;
}

// ─── PATCH /v1/organizations/:orgId/deals/:id → data ─────────────────────────

export interface UpdateDealData {
  deal: DealData;
}

// ─── PATCH /v1/organizations/:orgId/deals/:id/stage → data ───────────────────

export interface ChangeDealStageData {
  deal: DealData;
}

// ─── DELETE /v1/organizations/:orgId/deals/:id → data ────────────────────────

export type DeleteDealData = Record<string, never>;
