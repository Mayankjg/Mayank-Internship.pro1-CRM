import type { PaginationData } from "@/types/common";
import type { LeadStatus } from "./lead.constants";

// ─── Lead tag (embedded in detail response) ───────────────────────────────────

export interface LeadTagData {
  id:          string;
  name:        string;
  slug:        string;
  description: string | null;
  color:       string;
}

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
// Returned by: POST /leads, POST /leads/:id/products, PATCH /leads/:id/status

export interface LeadProductData {
  id:                 string;
  entity_type:        string;
  entity_id:          string;
  product_id:         string;
  product_name:       string;
  sku:                string;
  unit_price_default: string;
  currency:           string;
  billing_cycle:      string;        // API always returns a string e.g. "one_time"
  is_recurring:       0 | 1;
  quantity:           string;
  override_price:     string | null;
  discount:           string;        // always a string e.g. "0.00"
  note:               string | null;
  created_at:         string;
  total_price:        string;
}

// ─── Lead activity ────────────────────────────────────────────────────────────

export interface LeadActivityData {
  id:                  string;
  action:              string;
  description:         string;
  metadata:            Record<string, unknown>;
  created_at:          string;
  performed_by:        string;
  performed_by_name:   string;
  performed_by_avatar: string | null;
}

// ─── Lead note ────────────────────────────────────────────────────────────────

export interface LeadNoteData {
  id:              string;
  organization_id: string;
  lead_id:         string;
  lead_title:      string;
  content:         string;
  created_by:      string;
  created_by_name: string;
  created_at:      string;
  updated_at:      string;
}

// ─── Lead reminder ────────────────────────────────────────────────────────────

export interface LeadReminderData {
  id:               string;
  organization_id:  string;
  lead_id:          string;
  lead_title:       string;
  title:            string;
  description:      string | null;
  remind_at:        string;
  status:           string;
  assigned_to:      string | null;
  assigned_to_name: string | null;
  created_by:       string;
  created_by_name:  string;
  completed_at:     string | null;
  created_at:       string;
  updated_at:       string;
}

// ─── Lead task ────────────────────────────────────────────────────────────────

export interface LeadTaskData {
  id:               string;
  organization_id:  string;
  lead_id:          string;
  lead_title:       string;
  title:            string;
  description:      string | null;
  due_at:           string | null;
  priority:         string;
  status:           string;
  assigned_to:      string | null;
  assigned_to_name: string | null;
  created_by:       string;
  created_by_name:  string;
  completed_at:     string | null;
  created_at:       string;
  updated_at:       string;
}

// ─── Base lead entity ─────────────────────────────────────────────────────────

export interface LeadData {
  id:               string;
  organization_id:  string;
  contact_id:       string;
  contact_name:     string | null;
  contact_email:    string | null;
  contact_company:  string | null;
  contact_phone:    string | null;
  contact_website:  string | null;
  assigned_to:      string | null;
  assigned_to_name: string | null;
  title:            string;
  status:           LeadStatus;
  priority:         string | null;
  score:            number | null;
  source:           string | null;
  budget:           string | null;
  currency:         string | null;
  expected_close:   string | null;
  notes:            string | null;
  meta:             Record<string, string> | null;
  voided_at:        string | null;
  voided_by:        string | null;
  void_reason:      string | null;
  created_at:       string;
  updated_at:       string;
}

// ─── Lead list item ───────────────────────────────────────────────────────────

export interface LeadListItem extends LeadData {
  products: LeadListProductData[];
}

// ─── Lead with full products ──────────────────────────────────────────────────
// Used by: POST /leads, PATCH /leads/:id/status, PATCH /leads/:id/void, PATCH /leads/:id/restore

export interface LeadWithProductsData extends LeadData {
  products?: LeadProductData[];
}

// ─── Lead detail ──────────────────────────────────────────────────────────────
// GET /leads/:id — notes is LeadNoteData[], not string

export interface LeadDetailData extends Omit<LeadWithProductsData, "notes"> {
  notes:               LeadNoteData[];
  tags:                LeadTagData[];          // proper tag shape
  reminders:           LeadReminderData[] | { rows: LeadReminderData[]; total: number };
  tasks:               { rows: LeadTaskData[]; total: number }; // API returns paginated object, NOT a flat array
  activities:          LeadActivityData[];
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
  won:            number;
  lost:           number;
  void:           number;
}

// ─── GET /v1/organizations/:orgId/leads → data ───────────────────────────────

export interface ListLeadsData {
  leads:      LeadListItem[];
  pagination: PaginationData;
  tab_counts: LeadTabCounts;
  _scope:     string;
}

// ─── GET /v1/organizations/:orgId/leads/:id → data ───────────────────────────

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

// ─── PATCH /v1/organizations/:orgId/leads/:leadId/status → data ──────────────

export interface ChangeLeadStatusData {
  lead: LeadWithProductsData;
}

// ─── PATCH /v1/organizations/:orgId/leads/:leadId/void → data ────────────────

export interface VoidLeadData {
  lead: LeadWithProductsData;
}

// ─── PATCH /v1/organizations/:orgId/leads/:leadId/restore → data ─────────────

export interface RestoreLeadData {
  lead: LeadWithProductsData;
}

// ─── DELETE /v1/organizations/:orgId/leads/:leadId → data ────────────────────
// Returns no data payload — success + message only

export type DeleteLeadData = Record<never, never>;

// ─── GET /v1/organizations/:orgId/leads/:id/activities → data ────────────────

export interface ListLeadActivitiesData {
  activities: LeadActivityData[];
  pagination: PaginationData;
}

// ─── POST /v1/organizations/:orgId/leads/:leadId/notes → data ────────────────

export interface CreateLeadNoteData {
  note: LeadNoteData;
}

// ─── POST /v1/organizations/:orgId/leads/:leadId/reminders → data ────────────

export interface CreateLeadReminderData {
  reminder: LeadReminderData;
}

// ─── POST /v1/organizations/:orgId/leads/:leadId/tasks → data ────────────────

export interface CreateLeadTaskData {
  task: LeadTaskData;
}

// ─── POST /v1/organizations/:orgId/leads/:leadId/products → data ─────────────

export interface AttachLeadProductData {
  product: LeadProductData;
}

// ─── POST /v1/organizations/:orgId/lead/:leadId/tags → data ──────────────────
// Returns the full updated tag list on the lead

export interface AddLeadTagData {
  tags: LeadTagData[];
}
