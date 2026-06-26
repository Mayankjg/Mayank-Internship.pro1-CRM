import type { PaginationData } from "@/types/common";
import type { LeadStatus } from "./lead.constants";

// ─── Lead tag ─────────────────────────────────────────────────────────────────

export interface LeadTagData {
  id:          string;
  name:        string;
  slug:        string;
  description: string | null;
  color:       string;
}

// ─── Lead contact ──────────────────────────────────────────────────────────────

export interface LeadContactData {
  id:               string;
  organization_id:  string;
  assigned_to:      string | null;
  assigned_to_name: string | null;
  first_name:       string | null;
  last_name:        string | null;
  full_name:        string | null;
  email:            string | null;
  phone:            string | null;
  mobile:           string | null;
  company:          string | null;
  job_title:        string | null;
  website:          string | null;
  source:           string | null;
  linkedin_url:     string | null;
  address:          string | null;
  address_line1:    string | null;
  address_line2:    string | null;
  city:             string | null;
  state:            string | null;
  postal_code:      string | null;
  country:          string | null;
  country_code:     string | null;
  notes:            string | null;
  meta:             Record<string, unknown> | null;
  is_active:        0 | 1;
  created_at:       string;
  updated_at:       string;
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

export interface LeadProductData {
  id:                 string;
  entity_type:        string;
  entity_id:          string;
  product_id:         string;
  product_name:       string;
  sku:                string;
  unit_price_default: string;
  currency:           string;
  billing_cycle:      string;
  is_recurring:       0 | 1;
  quantity:           string;
  unit_price?:        string | null;
  override_price?:    string | null;
  discount:           string;
  note:               string | null;
  created_at:         string;
  total_price:        string;
}

// ─── Lead activity ────────────────────────────────────────────────────────────

export type LeadActivityAction =
  | "lead.assigned"
  | "lead.unassigned"
  | "lead.updated"
  | "lead.reminder_set"
  | "lead.note_added"
  | "lead.status_changed"
  | (string & {});

export interface LeadActivityMetadata {
  lead_id?: string;
  lead_url?: string;
  event_key?: string;
  assigned_to?: string | null;
  old_assigned_to?: string | null;
  to?: string | null;
  from?: string | null;
  reason?: string;
  title?: string;
  status?: string;
  remind_at?: string;
  reminder_id?: string;
  note_id?: string;
  [key: string]: unknown;
}

export interface LeadActivityData {
  id:                  string;
  action:              LeadActivityAction;
  description:         string;
  metadata:            LeadActivityMetadata;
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
  contact_id?:      string | null;
  contact_name?:    string | null;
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
  contact_id?:      string | null;
  contact_name?:    string | null;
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
  contact_name?:    string | null;
  contact_email?:   string | null;
  contact_company?: string | null;
  contact_phone?:   string | null;
  contact_website?: string | null;
  contact?:         LeadContactData | null;
  assigned_to:      string | null;
  assigned_to_name: string | null;
  title:            string;
  stage:            string | null;
  status:           LeadStatus;
  priority:         string | null;
  score:            number | null;
  source:           string | null;
  budget:           string | null;
  currency:         string | null;
  expected_close:   string | null;
  notes:            string | null;
  meta:             Record<string, unknown> | null;
  voided_at:        string | null;
  voided_by:        string | null;
  void_reason:      string | null;
  can_take_back?:   boolean;
  assigned_at:      string | null;
  created_at:       string;
  updated_at:       string;
}

// ─── Lead list item ───────────────────────────────────────────────────────────

export interface LeadListItem extends LeadData {
  products: LeadListProductData[];
}

// ─── Lead with full products ──────────────────────────────────────────────────

export interface LeadWithProductsData extends LeadData {
  products?: LeadProductData[];
}

// ─── Lead detail ──────────────────────────────────────────────────────────────
// reminders — API returns either a flat array or { rows, total } depending on context
// tasks     — API always returns { rows: LeadTaskData[]; total: number }

export interface LeadDetailData extends LeadWithProductsData {
  contact?: LeadContactData | null;
}

// ─── Tab counts ───────────────────────────────────────────────────────────────

export interface LeadTabCounts {
  all:        number;
  new:        number;
  unassigned: number;
  today:      number;
  upcoming:   number;
  missed:     number;
  hot:        number;
  demo_scheduled: number;
  won:        number;
  lost:       number;
  void:       number;
}

// ─── GET /v1/organizations/:orgId/leads → data ───────────────────────────────

export interface ListLeadsData {
  leads:      LeadListItem[];
  pagination: PaginationData;
  tab_counts: LeadTabCounts;
  _scope:     string;
}

// ─── POST /v1/organizations/:orgId/leads/bulk → data ─────────────────────────

export interface BulkLeadResultItem {
  lead_id:   string;
  success:   boolean;
  skipped?:  boolean;
  message?:  string;
  lead?:     LeadWithProductsData;
  reminder?: LeadReminderData;
  tags?:     LeadTagData[];
}

export interface BulkLeadData {
  action:        string;
  total:         number;
  success_count: number;
  failed_count:  number;
  results:       BulkLeadResultItem[];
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

export type DeleteLeadData = Record<never, never>;

// ─── GET /v1/organizations/:orgId/leads/:id/activities → data ────────────────

export interface ListLeadActivitiesData {
  activities: LeadActivityData[];
  pagination: PaginationData;
}

export interface ListLeadNotesData {
  notes?: LeadNoteData[];
  rows?:  LeadNoteData[];
}

export interface ListLeadRemindersData {
  reminders?: LeadReminderData[];
  rows?:      LeadReminderData[];
  total?:     number;
}

export interface ListLeadTasksData {
  tasks?: LeadTaskData[];
  rows?:  LeadTaskData[];
  total?: number;
}

export interface ListLeadProductsData {
  products?: LeadProductData[];
  rows?:     LeadProductData[];
}

export interface ListLeadTagsData {
  tags?: LeadTagData[];
  rows?: LeadTagData[];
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

export type RemoveLeadProductData = Record<string, never>;

// ─── POST /v1/organizations/:orgId/leads/:leadId/tags → data ─────────────────

export interface AddLeadTagData {
  tags: LeadTagData[];
}

export interface RemoveLeadTagData {
  tags: LeadTagData[];
}
