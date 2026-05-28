import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type {
  CreateLeadPayload,
  ListLeadsData,
  GetLeadData,
  CreateLeadData,
  LeadDashboardData,
} from "@/types";

export type { CreateLeadPayload };

// Update payload type
export interface UpdateLeadPayload {
  assigned_to?: string | null;
  title?: string;
  status?: string;
  score?: number;
  source?: string;
  budget?: string;
  currency?: string;
  expected_close?: string;
  notes?: string;
}

// Typed response aliases
export type ListLeadsResponse  = ApiResponse<ListLeadsData>;
export type GetLeadResponse    = ApiResponse<GetLeadData>;
export type CreateLeadResponse = ApiResponse<CreateLeadData>;
export type UpdateLeadResponse = ApiResponse<CreateLeadData>; // Same structure as create
export type LeadDashboardResponse = ApiResponse<LeadDashboardData>;

export const leadService = {
  // GET /v1/organizations/:orgId/leads
  // res.data → { success, message, data: { leads[], pagination } }
  list: (orgId: string) =>
    api.get<ListLeadsResponse>(API_ENDPOINTS.LEADS.LIST(orgId)),

  // GET /v1/organizations/:orgId/leads/:id
  // res.data → { success, message, data: { lead } }
  getById: (orgId: string, id: string) =>
    api.get<GetLeadResponse>(API_ENDPOINTS.LEADS.BY_ID(orgId, id)),

  // POST /v1/organizations/:orgId/leads
  // res.data → { success, message, data: { lead } }
  // Server creates a new contact + lead atomically from the nested contact payload
  create: (orgId: string, payload: CreateLeadPayload) =>
    api.post<CreateLeadResponse>(API_ENDPOINTS.LEADS.CREATE(orgId), payload),
  
  // PATCH /v1/organizations/:orgId/leads/:id
  // res.data → { success, message, data: { lead } }
  update: (orgId: string, id: string, payload: UpdateLeadPayload) =>
    api.patch<UpdateLeadResponse>(API_ENDPOINTS.LEADS.UPDATE(orgId, id), payload),
  
  // GET /v1/organizations/:orgId/leads/dashboard
  // res.data → { success, message, data: { total_leads, new_unassigned, ... } }
  dashboard: (orgId: string) =>
    api.get<LeadDashboardResponse>(API_ENDPOINTS.LEADS.DASHBOARD(orgId)),
};