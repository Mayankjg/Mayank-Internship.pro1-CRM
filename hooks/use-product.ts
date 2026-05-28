import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  productService,
  type CreateProductPayload,
} from "@/services/product-service";
import { toUIProduct } from "@/types";
import { getUserFriendlyError } from "@/lib/errors";

export { type CreateProductPayload };

/* =========================
   Query Keys
========================= */

export const productKeys = {
  all:   (orgId: string) => ["products", orgId] as const,
  lists: (orgId: string) => ["products", orgId, "list"] as const,
};

/* =========================
   useProducts
   GET /v1/organizations/:orgId/products
   Returns normalised product list + raw pagination.
========================= */

export function useProducts(orgId: string) {
  return useQuery({
    queryKey: productKeys.lists(orgId),
    queryFn:  () => productService.list(orgId).then((res) => res.data),
    enabled:  !!orgId,
    select:   (response) => {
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
   useCreateProduct
   POST /v1/organizations/:orgId/products
========================= */

export function useCreateProduct(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    // res.data → ApiResponse<CreateProductData>
    // = { success, message, data: { product } }
    mutationFn: async (payload: CreateProductPayload) => {
      const res = await productService.create(orgId, payload);

      if (!res.data.success) {
        const error: any = new Error(
          res.data.message ?? "Failed to create product"
        );
        error.response = {
          status: 400,
          data: { success: false, message: res.data.message },
        };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response) => {
      // Invalidate list so new product appears immediately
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