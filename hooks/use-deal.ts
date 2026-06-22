import { useMutation, useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { ZodError, type ZodType } from "zod";
import { toast } from "sonner";
import {
  dealService,
  type ListDealsParams,
  type CreateDealPayload,
  type UpdateDealPayload,
  type ChangeDealStagePayload,
} from "@/services/deal-service";
import {
  toUIDeal,
  listDealsParamsSchema,
  createDealPayloadSchema,
  updateDealPayloadSchema,
  changeDealStagePayloadSchema,
} from "@/types";
import { getUserFriendlyError } from "@/lib/errors";

export {
  type ListDealsParams,
  type CreateDealPayload,
  type UpdateDealPayload,
  type ChangeDealStagePayload,
};

/* =========================
   Query Keys
========================= */

export const dealKeys = {
  all:    (orgId: string) => ["deals", orgId] as const,
  lists:  (orgId: string) => ["deals", orgId, "list"] as const,
  detail: (orgId: string, dealId: string) => ["deals", orgId, dealId] as const,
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

function formatZodError(error: ZodError): string {
  const issue = error.issues[0];
  if (!issue) return "Invalid deal payload";

  const path = issue.path.length > 0 ? `${issue.path.join(".")}: ` : "";
  return `${path}${issue.message}`;
}

function validateDealPayload<T>(schema: ZodType<T>, payload: unknown): T {
  try {
    return schema.parse(payload);
  } catch (error) {
    if (error instanceof ZodError) {
      throw toApiError(formatZodError(error), "Invalid deal payload");
    }
    throw error;
  }
}

/* =========================
   useDeals
   GET /v1/organizations/:orgId/deals
========================= */

export function useDeals(orgId: string, params?: ListDealsParams) {
  return useQuery({
    queryKey:        [...dealKeys.lists(orgId), params] as const,
    queryFn:         () => dealService.list(
      orgId,
      params ? validateDealPayload(listDealsParamsSchema, params) : undefined
    ).then((res) => res.data),
    enabled:         !!orgId,
    placeholderData: keepPreviousData,
    staleTime:       30 * 1000,
    select:          (response) => {
      if (!response.success || !response.data?.deals) {
        return { deals: [], pagination: null, tab_counts: null, scope: null };
      }
      return {
        deals:      response.data.deals.map(toUIDeal),
        pagination: response.data.pagination,
        tab_counts: response.data.tab_counts,
        scope:      response.data._scope,
      };
    },
  });
}

/* =========================
   useDeal
   GET /v1/organizations/:orgId/deals/:id
========================= */

export function useDeal(orgId: string, dealId: string) {
  return useQuery({
    queryKey: dealKeys.detail(orgId, dealId),
    queryFn:  () => dealService.getById(orgId, dealId).then((res) => res.data),
    enabled:  !!orgId && !!dealId,
    select:   (response) => {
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
      const parsedPayload = validateDealPayload(createDealPayloadSchema, payload);
      const res = await dealService.create(orgId, parsedPayload);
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
    createdDeal: mutation.data ? toUIDeal(mutation.data.data.deal) : null,
    isCreating:  mutation.isPending,
  };
}

/* =========================
   useUpdateDeal
   PATCH /v1/organizations/:orgId/deals/:id
========================= */

export function useUpdateDeal(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({ dealId, payload }: { dealId: string; payload: UpdateDealPayload }) => {
      const parsedPayload = validateDealPayload(updateDealPayloadSchema, payload);
      const res = await dealService.update(orgId, dealId, parsedPayload);
      if (!res.data.success) throw toApiError(res.data.message, "Failed to update deal");
      return res.data;
    },
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: dealKeys.lists(orgId) });
      queryClient.invalidateQueries({ queryKey: dealKeys.detail(orgId, variables.dealId) });
      toast.success(response.message ?? "Deal updated successfully.");
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "updateDeal"));
    },
  });

  return {
    ...mutation,
    updatedDeal: mutation.data ? toUIDeal(mutation.data.data.deal) : null,
    isUpdating:  mutation.isPending,
  };
}

/* =========================
   useChangeDealStage
   PATCH /v1/organizations/:orgId/deals/:id/stage
========================= */

export function useChangeDealStage(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({ dealId, payload }: { dealId: string; payload: ChangeDealStagePayload }) => {
      const parsedPayload = validateDealPayload(changeDealStagePayloadSchema, payload);
      const res = await dealService.changeStage(orgId, dealId, parsedPayload);
      if (!res.data.success) throw toApiError(res.data.message, "Failed to change deal stage");
      return res.data;
    },
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: dealKeys.lists(orgId) });
      queryClient.invalidateQueries({ queryKey: dealKeys.detail(orgId, variables.dealId) });
      toast.success(response.message ?? "Deal stage updated.");
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "changeDealStage"));
    },
  });

  return {
    ...mutation,
    updatedDeal:     mutation.data ? toUIDeal(mutation.data.data.deal) : null,
    isChangingStage: mutation.isPending,
  };
}

/* =========================
   useDeleteDeal
   DELETE /v1/organizations/:orgId/deals/:id
========================= */

export function useDeleteDeal(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (dealId: string) => {
      const res = await dealService.delete(orgId, dealId);
      if (!res.data.success) throw toApiError(res.data.message, "Failed to delete deal");
      return res.data;
    },
    onSuccess: (response, dealId) => {
      queryClient.invalidateQueries({ queryKey: dealKeys.lists(orgId) });
      queryClient.removeQueries({ queryKey: dealKeys.detail(orgId, dealId) });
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
