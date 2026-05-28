import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  leadService,
  type CreateLeadPayload,
  type UpdateLeadPayload,
} from "@/services/lead-service";
import { toUILead } from "@/types";
import { getUserFriendlyError } from "@/lib/errors";

export { type CreateLeadPayload, type UpdateLeadPayload };

/* =========================
   Query Keys
========================= */

export const leadKeys = {
  all:       (orgId: string) => ["leads", orgId] as const,
  lists:     (orgId: string) => ["leads", orgId, "list"] as const,
  detail:    (orgId: string, id: string) => ["leads", orgId, id] as const,
  dashboard: (orgId: string) => ["leads", orgId, "dashboard"] as const,
};

/* =========================
   useLeads
   GET /v1/organizations/:orgId/leads
========================= */

export function useLeads(orgId: string) {
  return useQuery({
    queryKey: leadKeys.lists(orgId),
    queryFn:  () => leadService.list(orgId).then((res) => res.data),
    enabled:  !!orgId,
    select:   (response) => {
      if (!response.success || !response.data?.leads) {
        return { leads: [], pagination: null };
      }
      return {
        leads:      response.data.leads.map(toUILead),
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
   Nested contact payload — server creates contact + lead atomically
========================= */

export function useCreateLead(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    // res.data → ApiResponse<CreateLeadData>
    // = { success, message, data: { lead } }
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
    isCreating: mutation.isPending,
  };
}

/* =========================
   useUpdateLead
   PATCH /v1/organizations/:orgId/leads/:id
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
      return response.data;   // LeadDashboardData — no normalisation needed
    },
  });
}