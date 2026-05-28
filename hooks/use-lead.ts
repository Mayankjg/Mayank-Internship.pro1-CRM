import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  leadService,
  type CreateLeadPayload,
} from "@/services/lead-service";
import { toUILead } from "@/types";
import { getUserFriendlyError } from "@/lib/errors";

export { type CreateLeadPayload };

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