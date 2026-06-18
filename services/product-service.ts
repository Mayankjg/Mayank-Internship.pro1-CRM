import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type {
  ListProductsParams,
  CreateProductPayload,
  UpdateProductPayload,
  ListProductsData,
  GetProductData,
  CreateProductData,
  UpdateProductData,
  DeleteProductData,
} from "@/types";

export type { ListProductsParams, CreateProductPayload, UpdateProductPayload };

// Typed response aliases
export type ListProductsResponse   = ApiResponse<ListProductsData>;
export type GetProductResponse     = ApiResponse<GetProductData>;
export type CreateProductResponse  = ApiResponse<CreateProductData>;
export type UpdateProductResponse  = ApiResponse<UpdateProductData>;
export type DeleteProductResponse  = ApiResponse<DeleteProductData>;

export const productService = {
  // GET /v1/organizations/:orgId/products
  // res.data → { success, message, data: { products[], pagination } }
  list: (orgId: string, params?: ListProductsParams) =>
    api.get<ListProductsResponse>(API_ENDPOINTS.PRODUCTS.LIST(orgId), { params }),

  // GET /v1/organizations/:orgId/products/:id
  // res.data → { success, message, data: { product } }
  getById: (orgId: string, id: string) =>
    api.get<GetProductResponse>(API_ENDPOINTS.PRODUCTS.BY_ID(orgId, id)),

  // POST /v1/organizations/:orgId/products
  // res.data → { success, message, data: { product } }
  create: (orgId: string, payload: CreateProductPayload) =>
    api.post<CreateProductResponse>(API_ENDPOINTS.PRODUCTS.CREATE(orgId), payload),

  // PATCH /v1/organizations/:orgId/products/:id
  // res.data → { success, message, data: { product } }
  update: (orgId: string, id: string, payload: UpdateProductPayload) =>
    api.patch<UpdateProductResponse>(API_ENDPOINTS.PRODUCTS.UPDATE(orgId, id), payload),
  // DELETE /v1/organizations/:orgId/products/:id
  // res.data → { success, message, data: { message } }
  delete: (orgId: string, id: string) =>
    api.delete<DeleteProductResponse>(API_ENDPOINTS.PRODUCTS.DELETE(orgId, id)),
};