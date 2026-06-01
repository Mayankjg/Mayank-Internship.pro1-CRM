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

// Lead list query parameters
export interface LeadListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  source?: string;
  assigned_to?: string;
  priority?: string; // "hot" | "warm" | "cold"
  product_id?: string;
  from_date?: string;
  to_date?: string;
}

// Typed response aliases
export type ListLeadsResponse     = ApiResponse<ListLeadsData>;
export type GetLeadResponse       = ApiResponse<GetLeadData>;
export type CreateLeadResponse    = ApiResponse<CreateLeadData>;
export type UpdateLeadResponse    = ApiResponse<UpdateLeadData>;
export type LeadDashboardResponse = ApiResponse<LeadDashboardData>;

export const leadService = {
  // GET /v1/organizations/:orgId/leads
  list: (orgId: string, params?: LeadListParams) => {
    const queryParams = new URLSearchParams();
    
    if (params) {
      if (params.page) queryParams.append('page', params.page.toString());
      if (params.limit) queryParams.append('limit', params.limit.toString());
      if (params.search) queryParams.append('search', params.search);
      if (params.status) queryParams.append('status', params.status);
      if (params.source) queryParams.append('source', params.source);
      if (params.assigned_to) queryParams.append('assigned_to', params.assigned_to);
      if (params.priority) queryParams.append('priority', params.priority);
      if (params.product_id) queryParams.append('product_id', params.product_id);
      if (params.from_date) queryParams.append('from_date', params.from_date);
      if (params.to_date) queryParams.append('to_date', params.to_date);
    }
    
    const url = queryParams.toString() 
      ? `${API_ENDPOINTS.LEADS.LIST(orgId)}?${queryParams.toString()}`
      : API_ENDPOINTS.LEADS.LIST(orgId);
    
    return api.get<ListLeadsResponse>(url);
  },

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