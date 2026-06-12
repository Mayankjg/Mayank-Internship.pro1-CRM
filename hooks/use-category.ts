import { useMutation, useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  categoryService,
  type ListCategoriesParams,
  type CreateCategoryPayload,
  type UpdateCategoryPayload,
} from "@/services/category-service";
import {
  toUICategoryWithChildren,
  toUICategoryWithChildrenSlim, 
} from "@/types";
import { getUserFriendlyError } from "@/lib/errors";

export { type ListCategoriesParams, type CreateCategoryPayload, type UpdateCategoryPayload };

/* =========================
   Query Keys
========================= */

export const categoryKeys = {

  all:    (orgId: string) => ["categories", orgId] as const,
  lists:  (orgId: string) => ["categories", orgId, "list"] as const,
  detail: (orgId: string, id: string) => ["categories", orgId, id] as const,
};

/* =========================
   Shared error helper
   Wraps a failed-but-200 API response into a throwable Error.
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
   useCategories
   GET /v1/organizations/:orgId/categories
========================= */

export function useCategories(orgId: string, params?: ListCategoriesParams) {
  return useQuery({
    queryKey:        [...categoryKeys.lists(orgId), params] as const,
    queryFn:         () => categoryService.list(orgId, params).then((res) => res.data),
    enabled:         !!orgId,
    placeholderData: keepPreviousData,
    staleTime:       30 * 1000,
    select:          (response) => {
      if (!response.success || !response.data?.categories) {
        return { categories: [], pagination: null };
      }
      return {
        categories: response.data.categories.map(toUICategoryWithChildren),
        pagination: response.data.pagination,
      };
    },
  });
}

/* =========================
   useCategory
   GET /v1/organizations/:orgId/categories/:id
========================= */

export function useCategory(orgId: string, id: string) {
  return useQuery({
    queryKey: categoryKeys.detail(orgId, id),
    queryFn:  () => categoryService.getById(orgId, id).then((res) => res.data),
    enabled:  !!orgId && !!id,
    select:   (response) => {
      if (!response.success || !response.data?.category) return null;
      
      return toUICategoryWithChildrenSlim(response.data.category);
    },
  });
}

/* =========================
   useCreateCategory
   POST /v1/organizations/:orgId/categories
========================= */

export function useCreateCategory(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: CreateCategoryPayload) => {
      const res = await categoryService.create(orgId, payload);
      if (!res.data.success) throw toApiError(res.data.message, "Failed to create category");
      return res.data;
    },

    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.lists(orgId) });
      toast.success(response.message ?? "Category created successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "createCategory"));
    },
  });

  return { ...mutation, isCreating: mutation.isPending };
}

/* =========================
   useUpdateCategory
   PUT /v1/organizations/:orgId/categories/:id
========================= */

export function useUpdateCategory(orgId: string, id: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: UpdateCategoryPayload) => {
      const res = await categoryService.update(orgId, id, payload);
      if (!res.data.success) throw toApiError(res.data.message, "Failed to update category");
      return res.data;
    },

    onSuccess: (response) => {
      
      queryClient.invalidateQueries({ queryKey: categoryKeys.lists(orgId) });
      queryClient.invalidateQueries({ queryKey: categoryKeys.detail(orgId, id) });
      toast.success(response.message ?? "Category updated successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "updateCategory"));
    },
  });

  return { ...mutation, isUpdating: mutation.isPending };
}

/* =========================
   useDeleteCategory
   DELETE /v1/organizations/:orgId/categories/:id
========================= */

export function useDeleteCategory(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await categoryService.delete(orgId, id);
      if (!res.data.success) throw toApiError(res.data.message, "Failed to delete category");
      return { ...res.data, _deletedId: id }; // carry id into onSuccess
    },

    onSuccess: (response) => {
     
      queryClient.invalidateQueries({ queryKey: categoryKeys.all(orgId) });
      toast.success(response.message ?? "Category deleted successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "deleteCategory"));
    },
  });

  return { ...mutation, isDeleting: mutation.isPending };
}