import type { DealStage } from "./deal.constants";

// ─── Query params for GET /deals ──────────────────────────────────────────────

export interface ListDealsParams {
  page?:        number;
  limit?:       number;
  stage?:       DealStage;
  assigned_to?: string;
  contact_id?:  string;
  lead_id?:     string;
  search?:      string;
}

// ─── POST /v1/organizations/:orgId/deals ─────────────────────────────────────

export interface CreateDealPayload {
  title:        string;
  lead_id?:     string;
  contact_id?:  string | null;
  assigned_to?: string | null;
  stage?:       DealStage;
  value?:       number;
  currency?:    string;
  probability?: number;
  priority?:    string;
  close_date?:  string;   // ISO date string
  notes?:       string;
  products?:    DealProductPayload[];
}

// ─── PATCH /v1/organizations/:orgId/deals/:id ────────────────────────────────

export interface UpdateDealPayload {
  title?:       string;
  contact_id?:  string | null;
  assigned_to?: string | null;
  value?:       number;
  currency?:    string;
  probability?: number;
  priority?:    string;
  close_date?:  string;   // ISO date string
  notes?:       string;
  lost_reason?: string;   // required when stage === "lost"
}

// ─── PATCH /v1/organizations/:orgId/deals/:id/stage ──────────────────────────

export interface ChangeDealStagePayload {
  stage: DealStage;
}

// â”€â”€â”€ Product item inside CreateDealPayload â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export interface DealProductPayload {
  product_id:  string;
  quantity:    number;
  unit_price?: number;
  discount?:   number;
  note?:       string;
}
