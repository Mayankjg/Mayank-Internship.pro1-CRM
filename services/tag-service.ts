import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type {
  CreateTagPayload,
  ListTagsData,
  CreateTagData,
} from "@/types";

export type { CreateTagPayload };

// Typed response aliases
export type ListTagsResponse  = ApiResponse<ListTagsData>;
export type CreateTagResponse = ApiResponse<CreateTagData>;

export const tagService = {
  // GET /v1/organizations/:orgId/tags/
  // res.data → { success, message, data: { tags[] } }
  list: (orgId: string) =>
    api.get<ListTagsResponse>(API_ENDPOINTS.TAGS.LIST(orgId)),

  // POST /v1/organizations/:orgId/tags/
  // res.data → { success, message, data: { tag } }
  create: (orgId: string, payload: CreateTagPayload) =>
    api.post<CreateTagResponse>(API_ENDPOINTS.TAGS.CREATE(orgId), payload),
};