import { useMutation, useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  dealService,
  type ListDealsParams,
  type CreateDealPayload,
  type UpdateDealPayload,
  type UpdateDealStagePayload,
} from "@/services/deal-service";
import { toUIDeal, type DealStageOption } from "@/types/deal";
import { getUserFriendlyError } from "@/lib/errors";

export { type ListDealsParams, type CreateDealPayload, type UpdateDealPayload, type UpdateDealStagePayload };

/* =========================
   Query Keys
========================= */

export const dealKeys = {
  all: (orgId: string) => ["deals", orgId] as const,
  lists: (orgId: string) => ["deals", orgId, "list"] as const,
  detail: (orgId: string, id: string) => ["deals", orgId, id] as const,
};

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
   useDeals
   GET /v1/organizations/:orgId/deals
========================= */

export function useDeals(
  orgId: string,
  params?: ListDealsParams,
  stages?: DealStageOption[]
) {
  return useQuery({
    queryKey: [...dealKeys.lists(orgId), params] as const,
    queryFn: () => dealService.list(orgId, params).then((res) => res.data),
    enabled: !!orgId,
    placeholderData: keepPreviousData,
    staleTime: 30 * 1000,
    select: (response) => {
      if (!response.success || !response.data?.deals) {
        return [];
      }
      return response.data.deals.map((deal) => toUIDeal(deal, stages));
    },
  });
}

/* =========================
   useDeal
   GET /v1/organizations/:orgId/deals/:id
========================= */

export function useDeal(orgId: string, id: string) {
  return useQuery({
    queryKey: dealKeys.detail(orgId, id),
    queryFn: () => dealService.getById(orgId, id).then((res) => res.data),
    enabled: !!orgId && !!id,
    select: (response) => {
      if (!response.success || !response.data?.deal) return null;
      return toUIDeal(response.data.deal);
    },
  });
}

/* =========================
   useCreateDeal
   POST /v1/organizations/:orgId/deals
========================= */

export function useCreateDeal(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: CreateDealPayload) => {
      const res = await dealService.create(orgId, payload);

      if (!res.data.success) throw toApiError(res.data.message, "Failed to create deal");

      return res.data;
    },

    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: dealKeys.lists(orgId) });
      toast.success(response.message ?? "Deal created successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "createDeal"));
    },
  });

  return {
    ...mutation,
    isCreating: mutation.isPending,
  };
}

/* =========================
   useUpdateDeal
   PATCH /v1/organizations/:orgId/deals/:id
========================= */

export function useUpdateDeal(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: UpdateDealPayload }) => {
      const res = await dealService.update(orgId, id, payload);

      if (!res.data.success) throw toApiError(res.data.message, "Failed to update deal");

      return res.data;
    },

    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: dealKeys.lists(orgId) });
      queryClient.invalidateQueries({ queryKey: dealKeys.detail(orgId, variables.id) });
      toast.success(response.message ?? "Deal updated successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "updateDeal"));
    },
  });

  return {
    ...mutation,
    isUpdating: mutation.isPending,
  };
}

/* =========================
   useUpdateDealStage
   PATCH /v1/organizations/:orgId/deals/:id/stage
========================= */

export function useUpdateDealStage(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: UpdateDealStagePayload }) => {
      const res = await dealService.updateStage(orgId, id, payload);

      if (!res.data.success) throw toApiError(res.data.message, "Failed to update deal stage");

      return res.data;
    },

    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: dealKeys.lists(orgId) });
      queryClient.invalidateQueries({ queryKey: dealKeys.detail(orgId, variables.id) });
      toast.success(response.message ?? "Deal stage updated successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "updateDealStage"));
    },
  });

  return {
    ...mutation,
    isUpdatingStage: mutation.isPending,
  };
}

/* =========================
   useDeleteDeal
   DELETE /v1/organizations/:orgId/deals/:id
========================= */

export function useDeleteDeal(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await dealService.delete(orgId, id);

      if (!res.data.success) throw toApiError(res.data.message, "Failed to delete deal");

      return res.data;
    },

    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: dealKeys.lists(orgId) });
      toast.success(response.message ?? "Deal deleted successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "deleteDeal"));
    },
  });

  return {
    ...mutation,
    isDeleting: mutation.isPending,
  };
}
