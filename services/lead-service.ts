import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type {
  CreateLeadPayload,
  ListLeadsData,
  GetLeadData,
  CreateLeadData,
} from "@/types";

export type { CreateLeadPayload };

// Typed response aliases
export type ListLeadsResponse  = ApiResponse<ListLeadsData>;
export type GetLeadResponse    = ApiResponse<GetLeadData>;
export type CreateLeadResponse = ApiResponse<CreateLeadData>;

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
};