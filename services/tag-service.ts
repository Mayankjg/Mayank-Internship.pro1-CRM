import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type {
  ListTagsParams,
  CreateTagPayload,
  UpdateTagPayload,
  ListTagsData,
  CreateTagData,
  UpdateTagData,
  GetTagData,
  DeleteTagData,
} from "@/types";

export type { ListTagsParams, CreateTagPayload, UpdateTagPayload };

// Typed response aliases
export type ListTagsResponse   = ApiResponse<ListTagsData>;
export type CreateTagResponse  = ApiResponse<CreateTagData>;
export type UpdateTagResponse  = ApiResponse<UpdateTagData>;
export type GetTagResponse     = ApiResponse<GetTagData>;
export type DeleteTagResponse  = ApiResponse<DeleteTagData>;

export const tagService = {
  // GET /v1/organizations/:orgId/tags/
  list: (orgId: string, params?: ListTagsParams) =>
    api.get<ListTagsResponse>(API_ENDPOINTS.TAGS.LIST(orgId), { params }),

  // POST /v1/organizations/:orgId/tags/
  create: (orgId: string, payload: CreateTagPayload) =>
    api.post<CreateTagResponse>(API_ENDPOINTS.TAGS.CREATE(orgId), payload),

  // GET /v1/organizations/:orgId/tags/:id
  getById: (orgId: string, tagId: string) =>
    api.get<GetTagResponse>(API_ENDPOINTS.TAGS.GET_BY_ID(orgId, tagId)),

  // PATCH /v1/organizations/:orgId/tags/:id
  update: (orgId: string, tagId: string, payload: UpdateTagPayload) =>
    api.patch<UpdateTagResponse>(API_ENDPOINTS.TAGS.UPDATE(orgId, tagId), payload),

  // DELETE /v1/organizations/:orgId/tags/:id
  delete: (orgId: string, tagId: string) =>
    api.delete<DeleteTagResponse>(API_ENDPOINTS.TAGS.DELETE(orgId, tagId)),
};