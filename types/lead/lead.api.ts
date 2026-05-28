import type { PaginationData } from "@/types/common";
import type { LeadStatus } from "./lead.constants";

/**
 * Shapes of the `data` field inside ApiResponse<T> for lead endpoints.
 */

// ─── Lead entity ──────────────────────────────────────────────────────────────
// budget comes back as string from server e.g. "15000.00"
// contact_* and assigned_to_name are denormalised — embedded by server

export interface LeadData {
  id:               string;
  organization_id:  string;
  contact_id:       string;
  contact_name:     string | null;     // denormalised
  contact_email:    string | null;     // denormalised
  contact_company:  string | null;     // denormalised
  assigned_to:      string | null;     // UUID of assigned user
  assigned_to_name: string | null;     // denormalised
  title:            string;
  status:           LeadStatus;
  score:            number | null;
  source:           string | null;
  budget:           string | null;     // server returns as string e.g. "15000.00"
  currency:         string | null;
  expected_close:   string | null;     // ISO date string
  notes:            string | null;
  meta:             Record<string, unknown> | null;
  created_at:       string;
  updated_at:       string;
}

// ─── GET /v1/organizations/:orgId/leads → data ───────────────────────────────

export interface ListLeadsData {
  leads:      LeadData[];
  pagination: PaginationData;
}

// ─── GET /v1/organizations/:orgId/leads/:id → data ───────────────────────────

export interface GetLeadData {
  lead: LeadData;
}

// ─── POST /v1/organizations/:orgId/leads → data ──────────────────────────────

export interface CreateLeadData {
  lead: LeadData;
}