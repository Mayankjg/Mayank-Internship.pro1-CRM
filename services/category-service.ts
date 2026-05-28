import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type {
  CreateCategoryPayload,
  UpdateCategoryPayload,
  ListCategoriesData,
  CreateCategoryData,
  GetCategoryData,
} from "@/types";

// Re-export payloads so hooks import from the service layer only
export type { CreateCategoryPayload, UpdateCategoryPayload };

// Typed response aliases
export type ListCategoriesResponse  = ApiResponse<ListCategoriesData>;
export type CreateCategoryResponse  = ApiResponse<CreateCategoryData>;
export type GetCategoryResponse     = ApiResponse<GetCategoryData>;
export type UpdateCategoryResponse  = ApiResponse<GetCategoryData>;
export type DeleteCategoryResponse  = ApiResponse<Record<string, never>>;

export const categoryService = {
  // GET /v1/organizations/:orgId/categories
  // res.data → { success, message, data: { categories: CategoryWithChildren[] } }
  list: (orgId: string) =>
    api.get<ListCategoriesResponse>(API_ENDPOINTS.CATEGORIES.LIST(orgId)),

  // POST /v1/organizations/:orgId/categories
  // res.data → { success, message, data: { category } }
  create: (orgId: string, payload: CreateCategoryPayload) =>
    api.post<CreateCategoryResponse>(API_ENDPOINTS.CATEGORIES.CREATE(orgId), payload),

  // GET /v1/organizations/:orgId/categories/:id
  // res.data → { success, message, data: { category } }
  getById: (orgId: string, id: string) =>
    api.get<GetCategoryResponse>(API_ENDPOINTS.CATEGORIES.BY_ID(orgId, id)),

  // PUT /v1/organizations/:orgId/categories/:id
  // res.data → { success, message, data: { category } }
  update: (orgId: string, id: string, payload: UpdateCategoryPayload) =>
    api.put<UpdateCategoryResponse>(API_ENDPOINTS.CATEGORIES.UPDATE(orgId, id), payload),

  // DELETE /v1/organizations/:orgId/categories/:id
  delete: (orgId: string, id: string) =>
    api.delete<DeleteCategoryResponse>(API_ENDPOINTS.CATEGORIES.DELETE(orgId, id)),
};