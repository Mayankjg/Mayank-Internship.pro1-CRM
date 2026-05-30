import type { LeadStatus } from "./lead.constants";

/**
 * Request payload types for Lead endpoints.
 */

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
// unit_price and discount optional — server uses product defaults if omitted

export interface LeadProductPayload {
  product_id:   string;
  quantity:     number;
  unit_price?:  number;   // override default price; omit to use product default
  discount?:    number;   // percentage discount e.g. 10 = 10%
  note?:        string;
}

// ─── POST /v1/organizations/:orgId/leads ─────────────────────────────────────

export interface CreateLeadPayload {
  title:           string;
  contact:         LeadContactPayload;    // server creates contact + lead atomically
  assigned_to?:    string;               // UUID of user to assign
  status?:         LeadStatus;
  score?:          number;
  source?:         string;
  budget?:         number;               // sent as number; returned as string
  currency?:       string;
  expected_close?: string;               // ISO date e.g. "2026-06-15T00:00:00.000Z"
  notes?:          string;
  meta?:           Record<string, unknown>;
  products?:       LeadProductPayload[]; // attach products at creation time
}

// ─── PATCH /v1/organizations/:orgId/leads/:id ─────────────────────────────────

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