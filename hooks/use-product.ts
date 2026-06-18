import { useMutation, useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  productService,
  type ListProductsParams,
  type CreateProductPayload,
  type UpdateProductPayload,
} from "@/services/product-service";
import { toUIProduct } from "@/types";
import { getUserFriendlyError } from "@/lib/errors";

export { type ListProductsParams, type CreateProductPayload, type UpdateProductPayload };

/* =========================
   Query Keys
========================= */

export const productKeys = {
  all:    (orgId: string) => ["products", orgId] as const,
  lists:  (orgId: string) => ["products", orgId, "list"] as const,
  detail: (orgId: string, id: string) => ["products", orgId, id] as const,
};

/* =========================
   Shared error helper
========================= */

function toApiError(message: string | undefined, fallback: string): Error {
  const error = new Error(message ?? fallback) as Error & {
    response: { status: number; data: { success: false; message: string } };
  };
  error.response = {
    status: 400,
    data: { success: false, message: message ?? fallback },
  };
  return error;
}

/* =========================
   useProducts
   GET /v1/organizations/:orgId/products
   Returns normalised product list + raw pagination.
========================= */

export function useProducts(orgId: string, params?: ListProductsParams) {
  return useQuery({
    queryKey:        [...productKeys.lists(orgId), params] as const,
    queryFn:         () => productService.list(orgId, params).then((res) => res.data),
    enabled:         !!orgId,
    placeholderData: keepPreviousData,
    staleTime:       30 * 1000,
    select:          (response) => {
      if (!response.success || !response.data?.products) {
        return { products: [], pagination: null };
      }
      return {
        products:   response.data.products.map(toUIProduct),
        pagination: response.data.pagination,
      };
    },
  });
}

/* =========================
   useProduct
   GET /v1/organizations/:orgId/products/:id
========================= */

export function useProduct(orgId: string, id: string) {
  return useQuery({
    queryKey: productKeys.detail(orgId, id),
    queryFn:  () => productService.getById(orgId, id).then((res) => res.data),
    enabled:  !!orgId && !!id,
    select:   (response) => {
      if (!response.success || !response.data?.product) return null;
      return toUIProduct(response.data.product);
    },
  });
}

/* =========================
   useCreateProduct
   POST /v1/organizations/:orgId/products
========================= */

export function useCreateProduct(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: CreateProductPayload) => {
      const res = await productService.create(orgId, payload);
      if (!res.data.success) throw toApiError(res.data.message, "Failed to create product");
      return res.data;
    },

    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists(orgId) });
      toast.success(response.message ?? "Product created successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "createProduct"));
    },
  });

  return {
    ...mutation,
    isCreating: mutation.isPending,
  };
}

/* =========================
   useUpdateProduct
   PATCH /v1/organizations/:orgId/products/:id
========================= */
export function useUpdateProduct(orgId: string, id: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: UpdateProductPayload) => {
      const res = await productService.update(orgId, id, payload);
      if (!res.data.success) throw toApiError(res.data.message, "Failed to update product");
      return res.data;
    },

    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists(orgId) });
      queryClient.invalidateQueries({ queryKey: productKeys.detail(orgId, id) });
      toast.success(response.message ?? "Product updated successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "updateProduct"));
    },
  });

  return { ...mutation, isUpdating: mutation.isPending };
}

/* =========================
   useDeleteProduct
   DELETE /v1/organizations/:orgId/products/:id
========================= */

export function useDeleteProduct(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await productService.delete(orgId, id);
      if (!res.data.success) throw toApiError(res.data.message, "Failed to delete product");
      return { ...res.data, _deletedId: id };
    },

    onSuccess: (response) => {
      // Invalidate all product queries for this org (list + any cached details)
      queryClient.invalidateQueries({ queryKey: productKeys.all(orgId) });
      toast.success(response.message ?? "Product deleted successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "deleteProduct"));
    },
  });

  return { ...mutation, isDeleting: mutation.isPending };
}