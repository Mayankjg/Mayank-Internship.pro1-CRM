import type { PaginationData } from "@/types/common";
import type { ContactData } from "../contact/contact.api";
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
  unit_price?:         string | null;
  override_price?:     string | null;
  discount:            string;
  note:                string | null;
  created_at:          string;
  total_price:         string;
}

export interface DealListProductData {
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

export interface DealTagData {
  id: string;
  name: string;
  slug?: string;
  description?: string | null;
  color: string;
}

// ─── Base deal entity ─────────────────────────────────────────────────────────


export interface DealTaskData {
  id: string;
  organization_id?: string;
  lead_id?: string | null;
  deal_id?: string | null;
  lead_title?: string | null;
  deal_title?: string | null;
  contact_id?: string | null;
  contact_name?: string | null;
  title: string;
  description?: string | null;
  due_at?: string | null;
  status: string;
  priority?: string | null;
  assigned_to?: string | null;
  assigned_to_name?: string | null;
  created_by?: string;
  created_by_name?: string;
  completed_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface DealReminderData {
  id: string;
  organization_id?: string;
  lead_id?: string | null;
  deal_id?: string | null;
  lead_title?: string | null;
  deal_title?: string | null;
  contact_id?: string | null;
  contact_name?: string | null;
  title: string;
  description?: string | null;
  remind_at?: string | null;
  status: string;
  assigned_to?: string | null;
  assigned_to_name?: string | null;
  created_by?: string;
  created_by_name?: string;
  completed_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface DealNoteData {
  id: string;
  organization_id?: string;
  lead_id?: string | null;
  deal_id?: string | null;
  lead_title?: string | null;
  deal_title?: string | null;
  content: string;
  created_by?: string;
  created_by_name?: string | null;
  created_at: string;
  updated_at?: string;
}


export interface DealActivityData {
  id: string;
  action: string;
  description: string;
  metadata: Record<string, unknown>;
  created_at: string;
  performed_by?: string;
  performed_by_name?: string;
  performed_by_avatar?: string | null;
}

export interface DealTaskListData {
  rows?: DealTaskData[];
  tasks?: DealTaskData[];
  total?: number;
}

export interface DealReminderListData {
  reminders?: DealReminderData[];
  rows?: DealReminderData[];
}

export interface DealNoteListData {
  notes?: DealNoteData[];
  rows?: DealNoteData[];
}

export interface DealActivityListData {
  activities?: DealActivityData[];
  rows?: DealActivityData[];
  pagination?: PaginationData;
}

export interface DealProductListData {
  products?: DealProductData[];
  rows?: DealProductData[];
}

export interface DealTagListData {
  tags?: DealTagData[];
  rows?: DealTagData[];
}
export interface DealData {
  id:               string;
  organization_id:  string;
  lead_id:          string | null;
  lead_title:       string | null;
  assigned_to:      string | null;
  assigned_to_name: string | null;
  contact_id:       string | null;
  contact_name?:    string | null;
  contact_email?:   string | null;
  contact_phone?:   string | null;
  contact_company?: string | null;
  contact_address?: string | null;
  contact_website?: string | null;
  contact?:         ContactData | null;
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
  meta:             Record<string, unknown> | null;
  created_at:       string;
  updated_at:       string;
  products?:        DealProductData[];
  tags?:            DealTagData[];
}

export interface DealListItem extends Omit<DealData, "products" | "tags" | "contact"> {
  products: DealListProductData[];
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
  deals:      DealListItem[];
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









