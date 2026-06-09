import { useMutation, useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  leadService,
  type ListLeadsParams,
  type CreateLeadPayload,
  type UpdateLeadPayload,
  type ChangeLeadStatusPayload,
  type CreateLeadNotePayload,
  type CreateLeadReminderPayload,
  type CreateLeadTaskPayload,
  type AttachLeadProductPayload,
  type AttachLeadTagPayload,
} from "@/services/lead-service";
import {
  toUILeadListItem,
  toUILeadWithProducts,
  toUILeadDetail,
  toUILeadActivity,
  toUILeadNote,
  toUILeadReminder,
  toUILeadTask,
  toUILeadProduct,
  toUILeadTag,
} from "@/types";
import { getUserFriendlyError } from "@/lib/errors";

export {
  type ListLeadsParams,
  type CreateLeadPayload,
  type UpdateLeadPayload,
  type ChangeLeadStatusPayload,
  type CreateLeadNotePayload,
  type CreateLeadReminderPayload,
  type CreateLeadTaskPayload,
  type AttachLeadProductPayload,
  type AttachLeadTagPayload,
};

/* =========================
   Query Keys
========================= */

export const leadKeys = {
  all:        (orgId: string) => ["leads", orgId] as const,
  lists:      (orgId: string) => ["leads", orgId, "list"] as const,
  detail:     (orgId: string, id: string) => ["leads", orgId, id] as const,
  activities: (orgId: string, id: string) => ["leads", orgId, id, "activities"] as const,
};

/* =========================
   useLeads
   GET /v1/organizations/:orgId/leads
========================= */

export function useLeads(orgId: string, params?: ListLeadsParams) {
  return useQuery({
    queryKey:        [...leadKeys.lists(orgId), params] as const,
    queryFn:         () => leadService.list(orgId, params).then((res) => res.data),
    enabled:         !!orgId,
    placeholderData: keepPreviousData,  // prevents zero-flash on tab/filter switch
    staleTime:       30 * 1000,   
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
   useLeadActivities
   GET /v1/organizations/:orgId/leads/:id/activities
========================= */

export function useLeadActivities(orgId: string, id: string) {
  return useQuery({
    queryKey: leadKeys.activities(orgId, id),
    queryFn:  () => leadService.getActivities(orgId, id).then((res) => res.data),
    enabled:  !!orgId && !!id,
    select:   (response) => {
      if (!response.success || !response.data?.activities) {
        return { activities: [], pagination: null };
      }
      return {
        activities: response.data.activities.map(toUILeadActivity),
        pagination: response.data.pagination,
      };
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
        const error: any = new Error(res.data.message ?? "Failed to create lead");
        error.response = { status: 400, data: { success: false, message: res.data.message } };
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
========================= */

export function useUpdateLead(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: UpdateLeadPayload }) => {
      const res = await leadService.update(orgId, id, payload);

      if (!res.data.success) {
        const error: any = new Error(res.data.message ?? "Failed to update lead");
        error.response = { status: 400, data: { success: false, message: res.data.message } };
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

/* =========================
   useUpdateLeadStatus
   PATCH /v1/organizations/:orgId/leads/:leadId/status
========================= */

export function useUpdateLeadStatus(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({
      leadId,
      payload,
    }: {
      leadId:  string;
      payload: ChangeLeadStatusPayload;
    }) => {
      const res = await leadService.updateStatus(orgId, leadId, payload);

      if (!res.data.success) {
        const error: any = new Error(res.data.message ?? "Failed to update lead status");
        error.response = { status: 400, data: { success: false, message: res.data.message } };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: leadKeys.detail(orgId, variables.leadId) });
      queryClient.invalidateQueries({ queryKey: leadKeys.lists(orgId) });
      toast.success(response.message ?? "Lead status updated successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "updateLeadStatus"));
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

/* =========================
   useVoidLead
   PATCH /v1/organizations/:orgId/leads/:leadId/void
========================= */

export function useVoidLead(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (leadId: string) => {
      const res = await leadService.voidLead(orgId, leadId);

      if (!res.data.success) {
        const error: any = new Error(res.data.message ?? "Failed to void lead");
        error.response = { status: 400, data: { success: false, message: res.data.message } };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response, leadId) => {
      queryClient.invalidateQueries({ queryKey: leadKeys.lists(orgId) });
      queryClient.invalidateQueries({ queryKey: leadKeys.detail(orgId, leadId) });
      toast.success(response.message ?? "Lead voided successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "voidLead"));
    },
  });

  return {
    ...mutation,
    isVoiding: mutation.isPending,
  };
}

/* =========================
   useRestoreLead
   PATCH /v1/organizations/:orgId/leads/:leadId/restore
========================= */

export function useRestoreLead(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (leadId: string) => {
      const res = await leadService.restoreLead(orgId, leadId);

      if (!res.data.success) {
        const error: any = new Error(res.data.message ?? "Failed to restore lead");
        error.response = { status: 400, data: { success: false, message: res.data.message } };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response, leadId) => {
      queryClient.invalidateQueries({ queryKey: leadKeys.lists(orgId) });
      queryClient.invalidateQueries({ queryKey: leadKeys.detail(orgId, leadId) });
      toast.success(response.message ?? "Lead restored successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "restoreLead"));
    },
  });

  return {
    ...mutation,
    isRestoring: mutation.isPending,
  };
}

/* =========================
   useDeleteLead
   DELETE /v1/organizations/:orgId/leads/:leadId
========================= */

export function useDeleteLead(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (leadId: string) => {
      const res = await leadService.deleteLead(orgId, leadId);

      if (!res.data.success) {
        const error: any = new Error(res.data.message ?? "Failed to delete lead");
        error.response = { status: 400, data: { success: false, message: res.data.message } };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: leadKeys.lists(orgId) });
      toast.success(response.message ?? "Lead permanently deleted.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "deleteLead"));
    },
  });

  return {
    ...mutation,
    isDeleting: mutation.isPending,
  };
}

/* =========================
   useCreateLeadNote
   POST /v1/organizations/:orgId/leads/:leadId/notes
========================= */

export function useCreateLeadNote(orgId: string, leadId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: CreateLeadNotePayload) => {
      const res = await leadService.createNote(orgId, leadId, payload);

      if (!res.data.success) {
        const error: any = new Error(res.data.message ?? "Failed to create note");
        error.response = { status: 400, data: { success: false, message: res.data.message } };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: leadKeys.detail(orgId, leadId) });
      toast.success(response.message ?? "Note added successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "createNote"));
    },
  });

  return {
    ...mutation,
    createdNote: mutation.data
      ? toUILeadNote(mutation.data.data.note)
      : null,
    isCreating: mutation.isPending,
  };
}

/* =========================
   useCreateLeadReminder
   POST /v1/organizations/:orgId/leads/:leadId/reminders
========================= */

export function useCreateLeadReminder(orgId: string, leadId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: CreateLeadReminderPayload) => {
      const res = await leadService.createReminder(orgId, leadId, payload);

      if (!res.data.success) {
        const error: any = new Error(res.data.message ?? "Failed to create reminder");
        error.response = { status: 400, data: { success: false, message: res.data.message } };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: leadKeys.detail(orgId, leadId) });
      toast.success(response.message ?? "Reminder created successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "createReminder"));
    },
  });

  return {
    ...mutation,
    createdReminder: mutation.data
      ? toUILeadReminder(mutation.data.data.reminder)
      : null,
    isCreating: mutation.isPending,
  };
}

/* =========================
   useCreateLeadTask
   POST /v1/organizations/:orgId/leads/:leadId/tasks
========================= */

export function useCreateLeadTask(orgId: string, leadId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: CreateLeadTaskPayload) => {
      const res = await leadService.createTask(orgId, leadId, payload);

      if (!res.data.success) {
        const error: any = new Error(res.data.message ?? "Failed to create task");
        error.response = { status: 400, data: { success: false, message: res.data.message } };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: leadKeys.detail(orgId, leadId) });
      toast.success(response.message ?? "Task created successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "createTask"));
    },
  });

  return {
    ...mutation,
    createdTask: mutation.data
      ? toUILeadTask(mutation.data.data.task)
      : null,
    isCreating: mutation.isPending,
  };
}

/* =========================
   useAttachLeadProduct
   POST /v1/organizations/:orgId/leads/:leadId/products
========================= */

export function useAttachLeadProduct(orgId: string, leadId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: AttachLeadProductPayload) => {
      const res = await leadService.attachProduct(orgId, leadId, payload);

      if (!res.data.success) {
        const error: any = new Error(res.data.message ?? "Failed to attach product");
        error.response = { status: 400, data: { success: false, message: res.data.message } };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: leadKeys.detail(orgId, leadId) });
      queryClient.invalidateQueries({ queryKey: leadKeys.lists(orgId) });
      toast.success(response.message ?? "Product added successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "attachProduct"));
    },
  });

  return {
    ...mutation,
    attachedProduct: mutation.data
      ? toUILeadProduct(mutation.data.data.product)
      : null,
    isAttaching: mutation.isPending,
  };
}

/* =========================
   useAttachLeadTag
   POST /v1/organizations/:orgId/lead/:leadId/tags
========================= */

export function useAttachLeadTag(orgId: string, leadId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: AttachLeadTagPayload) => {
      const res = await leadService.attachTag(orgId, leadId, payload);

      if (!res.data.success) {
        const error: any = new Error(res.data.message ?? "Failed to attach tag");
        error.response = { status: 400, data: { success: false, message: res.data.message } };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: leadKeys.detail(orgId, leadId) });
      queryClient.invalidateQueries({ queryKey: leadKeys.lists(orgId) });
      toast.success(response.message ?? "Tag added successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "attachTag"));
    },
  });

  return {
    ...mutation,
    attachedTags: mutation.data
      ? mutation.data.data.tags.map(toUILeadTag)
      : null,
    isAttaching: mutation.isPending,
  };
}