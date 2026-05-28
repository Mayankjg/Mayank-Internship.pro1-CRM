import type { LeadStatus } from "./lead.constants";

/**
 * Request payload types for Lead endpoints.
 */

// ─── Nested contact shape inside CreateLeadPayload ────────────────────────────
// Server creates a new contact + lead in one call when this is provided

export interface LeadContactPayload {
  first_name:  string;
  last_name:   string;
  email?:      string;
  phone?:      string;
  mobile?:     string;
  company?:    string;
  job_title?:  string;
  source?:     string;
}

// ─── POST /v1/organizations/:orgId/leads ─────────────────────────────────────
// budget sent as number; server stores and returns as string
// contact is a nested object — server creates contact + lead atomically

export interface CreateLeadPayload {
  title:          string;
  contact:        LeadContactPayload;   // nested — creates contact alongside lead
  assigned_to?:   string;              // UUID of user to assign
  status?:        LeadStatus;
  score?:         number;
  source?:        string;
  budget?:        number;              // sent as number; returned as string
  currency?:      string;
  expected_close?: string;             // "YYYY-MM-DD"
  notes?:         string;
  meta?:          Record<string, unknown>;
}