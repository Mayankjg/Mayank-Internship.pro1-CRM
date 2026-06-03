import type { PaginationData } from "@/types/common";
import type { LeadStatus } from "./lead.constants";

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

// ─── Lead activity ────────────────────────────────────────────────────────────
// Returned in GET /leads/:id activities array and GET /leads/:id/activities

export interface LeadActivityData {
  id:                  string;
  action:              string;               // "lead.created" | "lead.assigned" etc.
  description:         string;
  metadata:            Record<string, unknown>;
  created_at:          string;
  performed_by:        string;
  performed_by_name:   string;
  performed_by_avatar: string | null;
}

// ─── Lead note ────────────────────────────────────────────────────────────────
// Items in the notes[] array on GET /leads/:id
// Also returned by POST /leads/:leadId/notes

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
  status:           string;           // "pending" | "completed"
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
  priority:         string;           // "high" | "medium" | "low"
  status:           string;           // "pending" | "completed"
  assigned_to:      string | null;
  assigned_to_name: string | null;
  created_by:       string;
  created_by_name:  string;
  completed_at:     string | null;
  created_at:       string;
  updated_at:       string;
}

// ─── Base lead entity ─────────────────────────────────────────────────────────
// notes here is the lead's own text field (string) — NOT the notes array in detail

export interface LeadData {
  id:               string;
  organization_id:  string;
  contact_id:       string;
  contact_name:     string | null;
  contact_email:    string | null;
  contact_company:  string | null;
  contact_phone:    string | null;    // added
  contact_website:  string | null;    // added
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
  notes:            string | null;    // lead's own text notes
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
// GET /leads/:id — `notes` is an array of note objects here, NOT a string
// Uses Omit to override the string notes field from LeadData

export interface LeadDetailData extends Omit<LeadWithProductsData, "notes"> {
  notes:               LeadNoteData[];       // overrides string | null
  tags:                Record<string, unknown>[];
  reminders:           LeadReminderData[];
  tasks:               LeadTaskData[];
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