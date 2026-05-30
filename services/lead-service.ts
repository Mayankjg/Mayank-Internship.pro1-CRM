import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type {
  CreateLeadPayload,
  UpdateLeadPayload,
  ListLeadsData,
  GetLeadData,
  CreateLeadData,
  UpdateLeadData,
  LeadDashboardData,
} from "@/types";

export type { CreateLeadPayload, UpdateLeadPayload };

// Typed response aliases
export type ListLeadsResponse     = ApiResponse<ListLeadsData>;
export type GetLeadResponse       = ApiResponse<GetLeadData>;
export type CreateLeadResponse    = ApiResponse<CreateLeadData>;
export type UpdateLeadResponse    = ApiResponse<UpdateLeadData>;
export type LeadDashboardResponse = ApiResponse<LeadDashboardData>;

export const leadService = {
  // GET /v1/organizations/:orgId/leads
  list: (orgId: string) =>
    api.get<ListLeadsResponse>(API_ENDPOINTS.LEADS.LIST(orgId)),

  // GET /v1/organizations/:orgId/leads/:id
  getById: (orgId: string, id: string) =>
    api.get<GetLeadResponse>(API_ENDPOINTS.LEADS.BY_ID(orgId, id)),

  // POST /v1/organizations/:orgId/leads
  // Server creates a new contact + lead atomically from the nested contact payload
  create: (orgId: string, payload: CreateLeadPayload) =>
    api.post<CreateLeadResponse>(API_ENDPOINTS.LEADS.CREATE(orgId), payload),

  // PATCH /v1/organizations/:orgId/leads/:id
  // res.data → { success, message, data: { lead with products[] } }
  update: (orgId: string, id: string, payload: UpdateLeadPayload) =>
    api.patch<UpdateLeadResponse>(API_ENDPOINTS.LEADS.BY_ID(orgId, id), payload),

  // GET /v1/organizations/:orgId/leads/dashboard
  dashboard: (orgId: string) =>
    api.get<LeadDashboardResponse>(API_ENDPOINTS.LEADS.DASHBOARD(orgId)),
};