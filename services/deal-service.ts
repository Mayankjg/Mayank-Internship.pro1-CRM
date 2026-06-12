import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type {
  ListDealsParams,
  CreateDealPayload,
  UpdateDealPayload,
  UpdateDealStagePayload,
  ListDealsData,
  GetDealData,
  CreateDealData,
  UpdateDealData,
  DeleteDealData,
} from "@/types/deal";

export type { ListDealsParams, CreateDealPayload, UpdateDealPayload, UpdateDealStagePayload };

// Typed response aliases
export type ListDealsResponse = ApiResponse<ListDealsData>;
export type GetDealResponse = ApiResponse<GetDealData>;
export type CreateDealResponse = ApiResponse<CreateDealData>;
export type UpdateDealResponse = ApiResponse<UpdateDealData>;
export type DeleteDealResponse = ApiResponse<DeleteDealData>;

export const dealService = {
  // GET /v1/organizations/:orgId/deals
  list: (orgId: string, params?: ListDealsParams) =>
    api.get<ListDealsResponse>(API_ENDPOINTS.DEALS.LIST(orgId), { params }),

  // GET /v1/organizations/:orgId/deals/:id
  getById: (orgId: string, id: string) =>
    api.get<GetDealResponse>(API_ENDPOINTS.DEALS.BY_ID(orgId, id)),

  // POST /v1/organizations/:orgId/deals
  create: (orgId: string, payload: CreateDealPayload) =>
    api.post<CreateDealResponse>(API_ENDPOINTS.DEALS.CREATE(orgId), payload),

  // PATCH /v1/organizations/:orgId/deals/:id
  update: (orgId: string, id: string, payload: UpdateDealPayload) =>
    api.patch<UpdateDealResponse>(API_ENDPOINTS.DEALS.UPDATE(orgId, id), payload),

  // PATCH /v1/organizations/:orgId/deals/:id/stage
  updateStage: (orgId: string, id: string, payload: UpdateDealStagePayload) =>
    api.patch<UpdateDealResponse>(API_ENDPOINTS.DEALS.UPDATE_STAGE(orgId, id), payload),

  // DELETE /v1/organizations/:orgId/deals/:id
  delete: (orgId: string, id: string) =>
    api.delete<DeleteDealResponse>(API_ENDPOINTS.DEALS.DELETE(orgId, id)),
};
