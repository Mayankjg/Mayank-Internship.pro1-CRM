import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type {
  CreateProductPayload,
  ListProductsData,
  CreateProductData,
} from "@/types";

export type { CreateProductPayload };

// Typed response aliases
export type ListProductsResponse  = ApiResponse<ListProductsData>;
export type CreateProductResponse = ApiResponse<CreateProductData>;

export const productService = {
  // GET /v1/organizations/:orgId/products
  // res.data → { success, message, data: { products[], pagination } }
  list: (orgId: string) =>
    api.get<ListProductsResponse>(API_ENDPOINTS.PRODUCTS.LIST(orgId)),

  // POST /v1/organizations/:orgId/products
  // res.data → { success, message, data: { product } }
  create: (orgId: string, payload: CreateProductPayload) =>
    api.post<CreateProductResponse>(API_ENDPOINTS.PRODUCTS.CREATE(orgId), payload),
};