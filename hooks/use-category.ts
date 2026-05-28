import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  categoryService,
  type CreateCategoryPayload,
  type UpdateCategoryPayload,
} from "@/services/category-service";
import { toUICategoryWithChildren, toUICategory } from "@/types";
import { getUserFriendlyError } from "@/lib/errors";

export { type CreateCategoryPayload, type UpdateCategoryPayload };

/* =========================
   Query Keys
========================= */

export const categoryKeys = {
  all:     (orgId: string) => ["categories", orgId] as const,
  lists:   (orgId: string) => ["categories", orgId, "list"] as const,
  detail:  (orgId: string, id: string) => ["categories", orgId, id] as const,
};

/* =========================
   useCategories
   GET /v1/organizations/:orgId/categories
   Returns full tree with nested children.
========================= */

export function useCategories(orgId: string) {
  return useQuery({
    queryKey: categoryKeys.lists(orgId),
    queryFn:  () => categoryService.list(orgId).then((res) => res.data),
    enabled:  !!orgId,
    select:   (response) => {
      if (!response.success || !response.data?.categories) {
        return [];
      }
      return response.data.categories.map(toUICategoryWithChildren);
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
      return toUICategoryWithChildren(response.data.category);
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
    // res.data → ApiResponse<CreateCategoryData>
    // = { success, message, data: { category } }
    mutationFn: async (payload: CreateCategoryPayload) => {
      const res = await categoryService.create(orgId, payload);

      if (!res.data.success) {
        const error: any = new Error(
          res.data.message ?? "Failed to create category"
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
      // Invalidate list so it refetches with the new category
      queryClient.invalidateQueries({ queryKey: categoryKeys.lists(orgId) });
      toast.success(response.message ?? "Category created successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "createCategory"));
    },
  });

  return {
    ...mutation,
    isCreating: mutation.isPending,
  };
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

      if (!res.data.success) {
        const error: any = new Error(
          res.data.message ?? "Failed to update category"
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
      // Invalidate both the list and this specific detail
      queryClient.invalidateQueries({ queryKey: categoryKeys.lists(orgId) });
      queryClient.invalidateQueries({ queryKey: categoryKeys.detail(orgId, id) });
      toast.success(response.message ?? "Category updated successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "updateCategory"));
    },
  });

  return {
    ...mutation,
    isUpdating: mutation.isPending,
  };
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

      if (!res.data.success) {
        const error: any = new Error(
          res.data.message ?? "Failed to delete category"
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
      // Invalidate list so deleted category disappears
      queryClient.invalidateQueries({ queryKey: categoryKeys.lists(orgId) });
      toast.success(response.message ?? "Category deleted successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "deleteCategory"));
    },
  });

  return {
    ...mutation,
    isDeleting: mutation.isPending,
  };
}