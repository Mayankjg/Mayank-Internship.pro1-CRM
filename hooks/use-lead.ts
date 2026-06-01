import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  leadService,
  type CreateLeadPayload,
  type UpdateLeadPayload,
  type LeadListParams,
} from "@/services/lead-service";
import { toUILead, toUILeadWithProducts } from "@/types";
import { getUserFriendlyError } from "@/lib/errors";

export { type CreateLeadPayload, type UpdateLeadPayload, type LeadListParams };

/* =========================
   Query Keys
========================= */

export const leadKeys = {
  all:       (orgId: string) => ["leads", orgId] as const,
  lists:     (orgId: string, params?: LeadListParams) => ["leads", orgId, "list", params] as const,
  detail:    (orgId: string, id: string) => ["leads", orgId, id] as const,
  dashboard: (orgId: string) => ["leads", orgId, "dashboard"] as const,
};

/* =========================
   useLeads
   GET /v1/organizations/:orgId/leads
========================= */

export function useLeads(orgId: string, params?: LeadListParams) {
  return useQuery({
    queryKey: leadKeys.lists(orgId, params),
    queryFn:  () => leadService.list(orgId, params).then((res) => res.data),
    enabled:  !!orgId,
    select:   (response) => {
      if (!response.success || !response.data?.leads) {
        return { leads: [], pagination: null };
      }
      return {
        leads:      response.data.leads.map(toUILeadWithProducts),
        pagination: response.data.pagination,
      };
    },
  });
}

/* =========================
   useLead
   GET /v1/organizations/:orgId/leads/:id
========================= */

export function useLead(orgId: string, id: string) {
  return useQuery({
    queryKey: leadKeys.detail(orgId, id),
    queryFn:  () => leadService.getById(orgId, id).then((res) => res.data),
    enabled:  !!orgId && !!id,
    select:   (response) => {
      if (!response.success || !response.data?.lead) return null;
      return toUILead(response.data.lead);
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
      queryClient.invalidateQueries({ queryKey: leadKeys.dashboard(orgId) });
      toast.success(response.message ?? "Lead created successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "createLead"));
    },
  });

  return {
    ...mutation,
    isCreating: mutation.isPending,
  };
}

/* =========================
   useUpdateLead
   PATCH /v1/organizations/:orgId/leads/:id
   Response includes embedded products array.
========================= */

export function useUpdateLead(orgId: string, id?: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    // res.data → ApiResponse<UpdateLeadData>
    // = { success, message, data: { lead with products[] } }
    mutationFn: async ({ id: leadId, payload }: { id: string; payload: UpdateLeadPayload }) => {
      const targetId = leadId ?? id;
      if (!targetId) throw new Error("Lead id is required for update");

      const res = await leadService.update(orgId, targetId, payload);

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

      return { data: res.data, leadId: targetId };
    },

    onSuccess: ({ data: response, leadId }) => {
      // Invalidate both list, detail, and dashboard
      queryClient.invalidateQueries({ queryKey: leadKeys.lists(orgId) });
      queryClient.invalidateQueries({ queryKey: leadKeys.detail(orgId, leadId) });
      queryClient.invalidateQueries({ queryKey: leadKeys.dashboard(orgId) });
      toast.success(response.message ?? "Lead updated successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "updateLead"));
    },
  });

  return {
    ...mutation,
    updatedLead: mutation.data
      ? toUILeadWithProducts(mutation.data.data.data.lead)
      : null,
    isUpdating: mutation.isPending,
  };
}

/* =========================
   useLeadDashboard
   GET /v1/organizations/:orgId/leads/dashboard
========================= */

export function useLeadDashboard(orgId: string) {
  return useQuery({
    queryKey: leadKeys.dashboard(orgId),
    queryFn:  () => leadService.dashboard(orgId).then((res) => res.data),
    enabled:  !!orgId,
    select:   (response) => {
      if (!response.success || !response.data) return null;
      return response.data;
    },
  });
}