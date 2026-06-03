import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  leadService,
  type ListLeadsParams,
  type CreateLeadPayload,
  type UpdateLeadPayload,
} from "@/services/lead-service";
import {
  toUILeadListItem,
  toUILeadWithProducts,
  toUILeadDetail,
} from "@/types";
import { getUserFriendlyError } from "@/lib/errors";

export { type ListLeadsParams, type CreateLeadPayload, type UpdateLeadPayload };

/* =========================
   Query Keys
========================= */

export const leadKeys = {
  all:    (orgId: string) => ["leads", orgId] as const,
  lists:  (orgId: string) => ["leads", orgId, "list"] as const,
  detail: (orgId: string, id: string) => ["leads", orgId, id] as const,
};

/* =========================
   useLeads
   GET /v1/organizations/:orgId/leads
========================= */

export function useLeads(orgId: string, params?: ListLeadsParams) {
  return useQuery({
    queryKey: [...leadKeys.lists(orgId), params] as const,
    queryFn:  () => leadService.list(orgId, params).then((res) => res.data),
    enabled:  !!orgId,
    select:   (response) => {
      if (!response.success || !response.data?.leads) {
        return { leads: [], pagination: null, tab_counts: null, scope: null };
      }
      return {
        leads:      response.data.leads.map(toUILeadListItem),
        pagination: response.data.pagination,
        tab_counts: response.data.tab_counts,
        scope:      response.data._scope,
      };
    },
  });
}

/* =========================
   useLead
   GET /v1/organizations/:orgId/leads/:id
   Returns UILeadDetail — includes tags, activities, activity_pagination.
========================= */

export function useLead(orgId: string, id: string) {
  return useQuery({
    queryKey: leadKeys.detail(orgId, id),
    queryFn:  () => leadService.getById(orgId, id).then((res) => res.data),
    enabled:  !!orgId && !!id,
    select:   (response) => {
      if (!response.success || !response.data?.lead) return null;
      return toUILeadDetail(response.data.lead);
    },
  });
}

/* =========================
   useCreateLead
   POST /v1/organizations/:orgId/leads
========================= */

export function useCreateLead(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: CreateLeadPayload) => {
      const res = await leadService.create(orgId, payload);

      if (!res.data.success) {
        const error: any = new Error(
          res.data.message ?? "Failed to create lead"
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
      queryClient.invalidateQueries({ queryKey: leadKeys.lists(orgId) });
      toast.success(response.message ?? "Lead created successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "createLead"));
    },
  });

  return {
    ...mutation,
    createdLead: mutation.data
      ? toUILeadWithProducts(mutation.data.data.lead)
      : null,
    isCreating: mutation.isPending,
  };
}

/* =========================
   useUpdateLead
   PATCH /v1/organizations/:orgId/leads/:id
   id passed inside mutateAsync — one hook handles all leads in the org.
========================= */

export function useUpdateLead(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: UpdateLeadPayload }) => {
      const res = await leadService.update(orgId, id, payload);

      if (!res.data.success) {
        const error: any = new Error(
          res.data.message ?? "Failed to update lead"
        );
        error.response = {
          status: 400,
          data: { success: false, message: res.data.message },
        };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: leadKeys.lists(orgId) });
      queryClient.invalidateQueries({ queryKey: leadKeys.detail(orgId, variables.id) });
      toast.success(response.message ?? "Lead updated successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "updateLead"));
    },
  });

  return {
    ...mutation,
    updatedLead: mutation.data
      ? toUILeadWithProducts(mutation.data.data.lead)
      : null,
    isUpdating: mutation.isPending,
  };
}