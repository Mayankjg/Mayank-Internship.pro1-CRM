import type { LeadStatus } from "./lead.constants";

// ─── Query params for GET /leads ──────────────────────────────────────────────

export interface ListLeadsParams {
  page?:           number;
  limit?:          number;
  search?:         string;
  tab?:            string;
  source?:         string;
  status?:         string;
  priority?:       string;
  product_id?:     string;
  assigned_to?:    string;
  follow_up_date?: string;
  follow_up_from?: string;
  follow_up_to?:   string;
}

// ─── Nested contact shape inside CreateLeadPayload ────────────────────────────

export interface LeadContactPayload {
  first_name: string;
  last_name:  string;
  email?:     string;
  phone?:     string;
  mobile?:    string;
  company?:   string;
  job_title?: string;
  source?:    string;
}

// ─── Product item inside CreateLeadPayload ────────────────────────────────────

export interface LeadProductPayload {
  product_id:  string;
  quantity:    number;
  unit_price?: number;
  discount?:   number;
  note?:       string;
}

// ─── POST /v1/organizations/:orgId/leads ─────────────────────────────────────

export interface CreateLeadPayload {
  title:           string;
  contact:         LeadContactPayload;
  assigned_to?:    string;
  status?:         LeadStatus;
  score?:          number;
  source?:         string;
  budget?:         number;
  currency?:       string;
  expected_close?: string;
  notes?:          string;
  meta?:           Record<string, unknown>;
  products?:       LeadProductPayload[];
}

// ─── PATCH /v1/organizations/:orgId/leads/:id ────────────────────────────────

export interface UpdateLeadPayload {
  title?:          string;
  assigned_to?:    string;
  status?:         LeadStatus;
  priority?:       string;
  score?:          number;
  source?:         string;
  budget?:         number;
  currency?:       string;
  expected_close?: string;
  notes?:          string;
  meta?:           Record<string, unknown>;
  tags?:           string[];  // array of tag IDs — used to replace the lead's full tag list
  products?:       string[];  // array of lead-product row IDs — used to replace the lead's full product list
}

// ─── PATCH /v1/organizations/:orgId/leads/:leadId/status ─────────────────────

export interface ChangeLeadStatusPayload {
  status: LeadStatus;
}

// ─── PATCH /v1/organizations/:orgId/leads/:leadId/void ───────────────────────

export interface VoidLeadPayload {
  void_reason?: string;
}

// ─── POST /v1/organizations/:orgId/leads/:leadId/notes ───────────────────────

export interface CreateLeadNotePayload {
  content: string;
}

// ─── POST /v1/organizations/:orgId/leads/:leadId/reminders ───────────────────

export interface CreateLeadReminderPayload {
  title:        string;
  description?: string;
  remind_at:    string;   // ISO date string e.g. "2026-06-03T10:00:00.000Z"
  assigned_to?: string;
}

// ─── POST /v1/organizations/:orgId/leads/:leadId/tasks ───────────────────────

export interface CreateLeadTaskPayload {
  title:        string;
  description?: string;
  due_at?:      string;   // ISO date string
  priority?:    string;   // "high" | "medium" | "low"
  assigned_to?: string;
}

// ─── POST /v1/organizations/:orgId/leads/:leadId/products ────────────────────

export interface AttachLeadProductPayload {
  product_id:  string;
  quantity?:   number;
  unit_price?: number;
  discount?:   number;
  note?:       string;
}

// ─── POST /v1/organizations/:orgId/leads/:leadId/tags ────────────────────────

export interface AttachLeadTagPayload {
  tag_id: string;  // Tag UUID
}