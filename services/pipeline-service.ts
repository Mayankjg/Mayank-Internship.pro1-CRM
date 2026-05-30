import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type {
  CreatePipelinePayload,
  UpdatePipelinePayload,
  CreateStagePayload,
  UpdateStagePayload,
  BatchUpdateStagesPayload,
  CreateDealPayload,
  UpdateDealPayload,
  ListPipelinesData,
  CreatePipelineData,
  GetPipelineData,
  ListStagesData,
  CreateStageData,
  ListDealsData,
  CreateDealData,
  GetDealData,
} from "@/types";

// Re-export payloads so hooks import from the service layer only
export type {
  CreatePipelinePayload,
  UpdatePipelinePayload,
  CreateStagePayload,
  UpdateStagePayload,
  BatchUpdateStagesPayload,
  CreateDealPayload,
  UpdateDealPayload,
};

// Typed response aliases
export type ListPipelinesResponse = ApiResponse<ListPipelinesData>;
export type CreatePipelineResponse = ApiResponse<CreatePipelineData>;
export type GetPipelineResponse = ApiResponse<GetPipelineData>;
export type UpdatePipelineResponse = ApiResponse<GetPipelineData>;
export type DeletePipelineResponse = ApiResponse<Record<string, never>>;

export type ListStagesResponse = ApiResponse<ListStagesData>;
export type CreateStageResponse = ApiResponse<CreateStageData>;
export type UpdateStageResponse = ApiResponse<CreateStageData>;
export type DeleteStageResponse = ApiResponse<Record<string, never>>;
export type BatchUpdateStagesResponse = ApiResponse<ListStagesData>;

export type ListDealsResponse = ApiResponse<ListDealsData>;
export type CreateDealResponse = ApiResponse<CreateDealData>;
export type GetDealResponse = ApiResponse<GetDealData>;
export type UpdateDealResponse = ApiResponse<GetDealData>;
export type DeleteDealResponse = ApiResponse<Record<string, never>>;

export const pipelineService = {
  // ─── Pipelines ──────────────────────────────────────────────────────────────

  // GET /v1/organizations/:orgId/pipelines
  list: (orgId: string) =>
    api.get<ListPipelinesResponse>(API_ENDPOINTS.PIPELINES.LIST(orgId)),

  // POST /v1/organizations/:orgId/pipelines
  create: (orgId: string, payload: CreatePipelinePayload) =>
    api.post<CreatePipelineResponse>(API_ENDPOINTS.PIPELINES.CREATE(orgId), payload),

  // GET /v1/organizations/:orgId/pipelines/:id
  getById: (orgId: string, id: string) =>
    api.get<GetPipelineResponse>(API_ENDPOINTS.PIPELINES.BY_ID(orgId, id)),

  // PUT /v1/organizations/:orgId/pipelines/:id
  update: (orgId: string, id: string, payload: UpdatePipelinePayload) =>
    api.put<UpdatePipelineResponse>(API_ENDPOINTS.PIPELINES.UPDATE(orgId, id), payload),

  // DELETE /v1/organizations/:orgId/pipelines/:id
  delete: (orgId: string, id: string) =>
    api.delete<DeletePipelineResponse>(API_ENDPOINTS.PIPELINES.DELETE(orgId, id)),

  // ─── Stages ─────────────────────────────────────────────────────────────────

  // GET /v1/organizations/:orgId/pipelines/:pipelineId/stages
  listStages: (orgId: string, pipelineId: string) =>
    api.get<ListStagesResponse>(API_ENDPOINTS.PIPELINES.STAGES.LIST(orgId, pipelineId)),

  // POST /v1/organizations/:orgId/pipelines/:pipelineId/stages
  createStage: (orgId: string, pipelineId: string, payload: CreateStagePayload) =>
    api.post<CreateStageResponse>(
      API_ENDPOINTS.PIPELINES.STAGES.CREATE(orgId, pipelineId),
      payload
    ),

  // PUT /v1/organizations/:orgId/pipelines/:pipelineId/stages/:id
  updateStage: (orgId: string, pipelineId: string, id: string, payload: UpdateStagePayload) =>
    api.put<UpdateStageResponse>(
      API_ENDPOINTS.PIPELINES.STAGES.UPDATE(orgId, pipelineId, id),
      payload
    ),

  // DELETE /v1/organizations/:orgId/pipelines/:pipelineId/stages/:id
  deleteStage: (orgId: string, pipelineId: string, id: string) =>
    api.delete<DeleteStageResponse>(
      API_ENDPOINTS.PIPELINES.STAGES.DELETE(orgId, pipelineId, id)
    ),

  // POST /v1/organizations/:orgId/pipelines/:pipelineId/stages/batch
  batchUpdateStages: (orgId: string, pipelineId: string, payload: BatchUpdateStagesPayload) =>
    api.post<BatchUpdateStagesResponse>(
      API_ENDPOINTS.PIPELINES.STAGES.BATCH_UPDATE(orgId, pipelineId),
      payload
    ),

  // ─── Deals ──────────────────────────────────────────────────────────────────

  // GET /v1/organizations/:orgId/pipelines/:pipelineId/deals
  listDeals: (orgId: string, pipelineId: string) =>
    api.get<ListDealsResponse>(API_ENDPOINTS.PIPELINES.DEALS.LIST(orgId, pipelineId)),

  // POST /v1/organizations/:orgId/pipelines/:pipelineId/deals
  createDeal: (orgId: string, pipelineId: string, payload: CreateDealPayload) =>
    api.post<CreateDealResponse>(
      API_ENDPOINTS.PIPELINES.DEALS.CREATE(orgId, pipelineId),
      payload
    ),

  // GET /v1/organizations/:orgId/deals/:id
  getDealById: (orgId: string, id: string) =>
    api.get<GetDealResponse>(API_ENDPOINTS.DEALS.BY_ID(orgId, id)),

  // PUT /v1/organizations/:orgId/deals/:id
  updateDeal: (orgId: string, id: string, payload: UpdateDealPayload) =>
    api.put<UpdateDealResponse>(API_ENDPOINTS.DEALS.UPDATE(orgId, id), payload),

  // DELETE /v1/organizations/:orgId/deals/:id
  deleteDeal: (orgId: string, id: string) =>
    api.delete<DeleteDealResponse>(API_ENDPOINTS.DEALS.DELETE(orgId, id)),
};
