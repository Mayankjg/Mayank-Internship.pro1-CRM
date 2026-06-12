import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type {
  ListDealsParams,
  CreateDealPayload,
  UpdateDealPayload,
  ChangeDealStagePayload,
  ListDealsData,
  GetDealData,
  CreateDealData,
  UpdateDealData,
  ChangeDealStageData,
  DeleteDealData,
} from "@/types";

export type {
  ListDealsParams,
  CreateDealPayload,
  UpdateDealPayload,
  ChangeDealStagePayload,
};

export type ListDealsResponse       = ApiResponse<ListDealsData>;
export type GetDealResponse         = ApiResponse<GetDealData>;
export type CreateDealResponse      = ApiResponse<CreateDealData>;
export type UpdateDealResponse      = ApiResponse<UpdateDealData>;
export type ChangeDealStageResponse = ApiResponse<ChangeDealStageData>;
export type DeleteDealResponse      = ApiResponse<DeleteDealData>;

export const dealService = {
  // GET /v1/organizations/:orgId/deals
  list: (orgId: string, params?: ListDealsParams) =>
    api.get<ListDealsResponse>(API_ENDPOINTS.DEALS.LIST(orgId), { params }),

  // GET /v1/organizations/:orgId/deals/:id
  getById: (orgId: string, dealId: string) =>
    api.get<GetDealResponse>(API_ENDPOINTS.DEALS.BY_ID(orgId, dealId)),

  // POST /v1/organizations/:orgId/deals
  create: (orgId: string, payload: CreateDealPayload) =>
    api.post<CreateDealResponse>(API_ENDPOINTS.DEALS.CREATE(orgId), payload),

  // PATCH /v1/organizations/:orgId/deals/:id
  update: (orgId: string, dealId: string, payload: UpdateDealPayload) =>
    api.patch<UpdateDealResponse>(API_ENDPOINTS.DEALS.UPDATE(orgId, dealId), payload),

  // PATCH /v1/organizations/:orgId/deals/:id/stage
  changeStage: (orgId: string, dealId: string, payload: ChangeDealStagePayload) =>
    api.patch<ChangeDealStageResponse>(API_ENDPOINTS.DEALS.STAGE(orgId, dealId), payload),

  // DELETE /v1/organizations/:orgId/deals/:id
  delete: (orgId: string, dealId: string) =>
    api.delete<DeleteDealResponse>(API_ENDPOINTS.DEALS.DELETE(orgId, dealId)),
};