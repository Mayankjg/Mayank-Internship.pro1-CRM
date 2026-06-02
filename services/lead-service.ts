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
  contact_id?: string;
  min_score?: number;
  max_score?: number;
  sort_by?: string;
  sort_dir?: string;
  tag_slugs?: string; // comma-separated slugs
  tab?: string;
  priority?: string; // "hot" | "warm" | "cold"
  product_id?: string;
  follow_up_date?: string;
  follow_up_from?: string;
  follow_up_to?: string;
  // Legacy support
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
      if (params.contact_id) queryParams.append('contact_id', params.contact_id);
      if (params.min_score !== undefined) queryParams.append('min_score', params.min_score.toString());
      if (params.max_score !== undefined) queryParams.append('max_score', params.max_score.toString());
      if (params.sort_by) queryParams.append('sort_by', params.sort_by);
      if (params.sort_dir) queryParams.append('sort_dir', params.sort_dir);
      if (params.tag_slugs) queryParams.append('tag_slugs', params.tag_slugs);
      if (params.tab) queryParams.append('tab', params.tab);
      if (params.priority) queryParams.append('priority', params.priority);
      if (params.product_id) queryParams.append('product_id', params.product_id);
      if (params.follow_up_date) queryParams.append('follow_up_date', params.follow_up_date);
      if (params.follow_up_from) queryParams.append('follow_up_from', params.follow_up_from);
      if (params.follow_up_to) queryParams.append('follow_up_to', params.follow_up_to);
      // Legacy support for from_date/to_date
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