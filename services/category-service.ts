import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type {
  ListCategoriesParams,
  CreateCategoryPayload,
  UpdateCategoryPayload,
  ListCategoriesData,
  CreateCategoryData,
  UpdateCategoryData,   
  GetCategoryData,
  DeleteCategoryData,   
} from "@/types";

// Re-export payloads so hooks import from the service layer only
export type { ListCategoriesParams, CreateCategoryPayload, UpdateCategoryPayload };

// Typed response aliases
export type ListCategoriesResponse  = ApiResponse<ListCategoriesData>;
export type CreateCategoryResponse  = ApiResponse<CreateCategoryData>;
export type GetCategoryResponse     = ApiResponse<GetCategoryData>;
export type UpdateCategoryResponse  = ApiResponse<UpdateCategoryData>;   // ✅ fixed
export type DeleteCategoryResponse  = ApiResponse<DeleteCategoryData>;   // ✅ fixed

export const categoryService = {
  // GET /v1/organizations/:orgId/categories
  list: (orgId: string, params?: ListCategoriesParams) =>
    api.get<ListCategoriesResponse>(API_ENDPOINTS.CATEGORIES.LIST(orgId), { params }),

  // POST /v1/organizations/:orgId/categories
  create: (orgId: string, payload: CreateCategoryPayload) =>
    api.post<CreateCategoryResponse>(API_ENDPOINTS.CATEGORIES.CREATE(orgId), payload),

  // GET /v1/organizations/:orgId/categories/:id
  getById: (orgId: string, id: string) =>
    api.get<GetCategoryResponse>(API_ENDPOINTS.CATEGORIES.BY_ID(orgId, id)),

  // PATCH /v1/organizations/:orgId/categories/:id
  update: (orgId: string, id: string, payload: UpdateCategoryPayload) =>
    api.patch<UpdateCategoryResponse>(API_ENDPOINTS.CATEGORIES.UPDATE(orgId, id), payload),

  // DELETE /v1/organizations/:orgId/categories/:id
  delete: (orgId: string, id: string) =>
    api.delete<DeleteCategoryResponse>(API_ENDPOINTS.CATEGORIES.DELETE(orgId, id)),
};