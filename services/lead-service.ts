import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type {
  ListLeadsParams,
  CreateLeadPayload,
  UpdateLeadPayload,
  ListLeadsData,
  GetLeadData,
  CreateLeadData,
  UpdateLeadData,
} from "@/types";

export type { ListLeadsParams, CreateLeadPayload, UpdateLeadPayload };

// Typed response aliases
export type ListLeadsResponse  = ApiResponse<ListLeadsData>;
export type GetLeadResponse    = ApiResponse<GetLeadData>;
export type CreateLeadResponse = ApiResponse<CreateLeadData>;
export type UpdateLeadResponse = ApiResponse<UpdateLeadData>;

export const leadService = {
  // GET /v1/organizations/:orgId/leads?page=1&limit=25
  // res.data → { success, message, data: { leads[], pagination, tab_counts, _scope } }
  list: (orgId: string, params?: ListLeadsParams) =>
    api.get<ListLeadsResponse>(API_ENDPOINTS.LEADS.LIST(orgId), { params }),

  // GET /v1/organizations/:orgId/leads/:id
  getById: (orgId: string, id: string) =>
    api.get<GetLeadResponse>(API_ENDPOINTS.LEADS.BY_ID(orgId, id)),

  // POST /v1/organizations/:orgId/leads
  create: (orgId: string, payload: CreateLeadPayload) =>
    api.post<CreateLeadResponse>(API_ENDPOINTS.LEADS.CREATE(orgId), payload),

  // PATCH /v1/organizations/:orgId/leads/:id
  update: (orgId: string, id: string, payload: UpdateLeadPayload) =>
    api.patch<UpdateLeadResponse>(API_ENDPOINTS.LEADS.BY_ID(orgId, id), payload),
};