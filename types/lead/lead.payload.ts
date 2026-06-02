import type { LeadStatus } from "./lead.constants";

/**
 * Request payload types for Lead endpoints.
 */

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
  follow_up_date?: string;   // exact date "YYYY-MM-DD"
  follow_up_from?: string;   // range start "YYYY-MM-DD"
  follow_up_to?:   string;   // range end "YYYY-MM-DD"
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
  score?:          number;
  source?:         string;
  budget?:         number;
  currency?:       string;
  expected_close?: string;
  notes?:          string;
  meta?:           Record<string, unknown>;
}