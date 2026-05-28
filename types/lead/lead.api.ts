import type { PaginationData } from "@/types/common";
import type { LeadStatus } from "./lead.constants";

/**
 * Shapes of the `data` field inside ApiResponse<T> for lead endpoints.
 */

// ─── Lead entity ──────────────────────────────────────────────────────────────

export interface LeadData {
  id:               string;
  organization_id:  string;
  contact_id:       string;
  contact_name:     string | null;
  contact_email:    string | null;
  contact_company:  string | null;
  assigned_to:      string | null;
  assigned_to_name: string | null;
  title:            string;
  status:           LeadStatus;
  score:            number | null;
  source:           string | null;
  budget:           string | null;     // server returns as string e.g. "15000.00"
  currency:         string | null;
  expected_close:   string | null;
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

// ─── Lead Dashboard ───────────────────────────────────────────────────────────

// Shared metric shape used by most dashboard cards
export interface LeadMetric {
  count:      number;
  change_pct: number | null;   // null = no comparison data available
  label:      string;
}

// won_this_month extends the base metric with a revenue field
export interface LeadMetricWithRevenue extends LeadMetric {
  revenue: number;
}

// admin_action is a flat summary — no count/change_pct/label structure
export interface LeadAdminAction {
  unassigned_leads: number;
  not_contacted:    number;
  missed_followups: number;
}

// ─── GET /v1/organizations/:orgId/leads/dashboard → data ─────────────────────

export interface LeadDashboardData {
  total_leads:      LeadMetric;
  new_unassigned:   LeadMetric;
  todays_followups: LeadMetric;
  missed_followups: LeadMetric;
  hot_leads:        LeadMetric;
  demo_scheduled:   LeadMetric;
  won_this_month:   LeadMetricWithRevenue;
  closed_leads:     LeadMetric;
  admin_action:     LeadAdminAction;
}