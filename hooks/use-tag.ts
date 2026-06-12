import { useMutation, useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  tagService,
  type ListTagsParams,
  type CreateTagPayload,
  type UpdateTagPayload,
} from "@/services/tag-service";
import { toUITag, toUITagFromEntity } from "@/types";
import { getUserFriendlyError } from "@/lib/errors";

export type { ListTagsParams, CreateTagPayload, UpdateTagPayload };

/* =========================
   Query Keys
========================= */

export const tagKeys = {
  all:    (orgId: string) => ["tags", orgId] as const,
  lists:  (orgId: string) => ["tags", orgId, "list"] as const,
  detail: (orgId: string, tagId: string) => ["tags", orgId, tagId] as const,
};

/* =========================
   useTags
   GET /v1/organizations/:orgId/tags/
========================= */

export function useTags(orgId: string, params?: ListTagsParams) {
  return useQuery({
    queryKey:        [...tagKeys.lists(orgId), params] as const,
    queryFn:         () => tagService.list(orgId, params).then((res) => res.data),
    enabled:         !!orgId,
    placeholderData: keepPreviousData,
    staleTime:       30 * 1000,
    select:          (response) => {
      if (!response.success || !response.data?.tags) {
        return { tags: [], pagination: null };
      }
      return {
        tags: response.data.tags.map(toUITag),
        pagination: response.data.pagination,
      };
    },
  });
}

/* =========================
   useTag
   GET /v1/organizations/:orgId/tags/:id
========================= */

export function useTag(orgId: string, tagId: string) {
  return useQuery({
    queryKey: tagKeys.detail(orgId, tagId),
    queryFn:  () => tagService.getById(orgId, tagId).then((res) => res.data),
    enabled:  !!orgId && !!tagId,
    select:   (response) => {
      if (!response.success || !response.data?.tag) return null;
      return toUITagFromEntity(response.data.tag);
    },
  });
}

/* =========================
   useCreateTag
   POST /v1/organizations/:orgId/tags/
========================= */

export function useCreateTag(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: CreateTagPayload) => {
      const res = await tagService.create(orgId, payload);

      if (!res.data.success) {
        const error: any = new Error(
          res.data.message ?? "Failed to create tag"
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
      queryClient.invalidateQueries({ queryKey: tagKeys.lists(orgId) });
      toast.success(response.message ?? "Tag created successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "createTag"));
    },
  });

  return {
    ...mutation,
    isCreating: mutation.isPending,
  };
}

/* =========================
   useUpdateTag
   PATCH /v1/organizations/:orgId/tags/:id
========================= */

export function useUpdateTag(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({
      tagId,
      payload,
    }: {
      tagId: string;
      payload: UpdateTagPayload;
    }) => {
      const res = await tagService.update(orgId, tagId, payload);

      if (!res.data.success) {
        const error: any = new Error(
          res.data.message ?? "Failed to update tag"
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
      queryClient.invalidateQueries({ queryKey: tagKeys.lists(orgId) });
      toast.success(response.message ?? "Tag updated successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "updateTag"));
    },
  });

  return {
    ...mutation,
    isUpdating: mutation.isPending,
  };
}

/* =========================
   useDeleteTag
   DELETE /v1/organizations/:orgId/tags/:id
========================= */

export function useDeleteTag(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (tagId: string) => {
      const res = await tagService.delete(orgId, tagId);

      if (!res.data.success) {
        const error: any = new Error(
          res.data.message ?? "Failed to delete tag"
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
      queryClient.invalidateQueries({ queryKey: tagKeys.lists(orgId) });
      toast.success(response.message ?? "Tag deleted successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "deleteTag"));
    },
  });

  return {
    ...mutation,
    isDeleting: mutation.isPending,
  };
}