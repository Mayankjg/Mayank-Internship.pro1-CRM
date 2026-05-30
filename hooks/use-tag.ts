import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  tagService,
  type CreateTagPayload,
} from "@/services/tag-service";
import { toUITag, toUITagFromCreated } from "@/types";
import { getUserFriendlyError } from "@/lib/errors";

export { type CreateTagPayload };

/* =========================
   Query Keys
========================= */

export const tagKeys = {
  all:   (orgId: string) => ["tags", orgId] as const,
  lists: (orgId: string) => ["tags", orgId, "list"] as const,
};

/* =========================
   useTags
   GET /v1/organizations/:orgId/tags/
========================= */

export function useTags(orgId: string) {
  return useQuery({
    queryKey: tagKeys.lists(orgId),
    queryFn:  () => tagService.list(orgId).then((res) => res.data),
    enabled:  !!orgId,
    select:   (response) => {
      if (!response.success || !response.data?.tags) return [];
      return response.data.tags.map(toUITag);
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
    // res.data → ApiResponse<CreateTagData>
    // = { success, message, data: { tag } }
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