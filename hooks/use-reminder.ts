import { useMutation, useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  reminderService,
  type ListRemindersParams,
  type CreateReminderPayload,
  type UpdateReminderPayload,
} from "@/services/reminder-service";
import { getUserFriendlyError } from "@/lib/errors";
import { leadKeys } from "@/hooks/use-lead";

export { type ListRemindersParams, type CreateReminderPayload, type UpdateReminderPayload };

/* =========================
   Query Keys
========================= */

export const reminderKeys = {
  all:    (orgId: string) => ["reminders", orgId] as const,
  lists:  (orgId: string) => ["reminders", orgId, "list"] as const,
  detail: (orgId: string, reminderId: string) => ["reminders", orgId, reminderId] as const,
};

/* =========================
   useReminders
   GET /v1/organizations/:orgId/reminders
   Returns all reminders across the org — used for dashboard reminder view.
========================= */

export function useReminders(orgId: string, params?: ListRemindersParams) {
  return useQuery({
    queryKey:        [...reminderKeys.lists(orgId), params] as const,
    queryFn:         () => reminderService.list(orgId, params).then((res) => res.data),
    enabled:         !!orgId,
    placeholderData: keepPreviousData,
    staleTime:       30 * 1000,
    select:          (response) => {
      if (!response.success || !response.data?.reminders) {
        return { reminders: [], pagination: null };
      }
      return {
        reminders:  response.data.reminders,
        pagination: response.data.pagination,
      };
    },
  });
}

/* =========================
   useReminder
   GET /v1/organizations/:orgId/reminders/:reminderId
========================= */

export function useReminder(orgId: string, reminderId: string) {
  return useQuery({
    queryKey: reminderKeys.detail(orgId, reminderId),
    queryFn:  () => reminderService.getById(orgId, reminderId).then((res) => res.data),
    enabled:  !!orgId && !!reminderId,
    select:   (response) => {
      if (!response.success || !response.data?.reminder) return null;
      return response.data.reminder;
    },
  });
}

/* =========================
   useCreateReminder
   POST /v1/organizations/:orgId/reminders
   When a lead id is present, also invalidates the lead detail cache.
========================= */

export function useCreateReminder(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: CreateReminderPayload) => {
      const res = await reminderService.create(orgId, payload);

      if (!res.data.success) {
        const error = new Error(res.data.message ?? "Failed to create reminder") as Error & { response?: { status: number; data: { success: boolean; message?: string } } };
        error.response = { status: 400, data: { success: false, message: res.data.message } };
        throw error;
      }

      return { data: res.data, leadId: payload.lead_id ?? null };
    },

    onSuccess: ({ data, leadId }) => {
      queryClient.invalidateQueries({ queryKey: reminderKeys.lists(orgId) });
      if (leadId) queryClient.invalidateQueries({ queryKey: leadKeys.detail(orgId, leadId) });
      toast.success(data.message ?? "Reminder created successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "createReminder"));
    },
  });

  return {
    ...mutation,
    isCreating: mutation.isPending,
  };
}

/* =========================
   useUpdateReminder
   PATCH /v1/organizations/:orgId/reminders/:reminderId
   When a lead id is present, also invalidates the lead detail cache.
========================= */

export function useUpdateReminder(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({
      reminderId,
      payload,
    }: {
      reminderId: string;
      leadId:     string | null;
      payload:    UpdateReminderPayload;
    }) => {
      const res = await reminderService.update(orgId, reminderId, payload);

      if (!res.data.success) {
        const error = new Error(res.data.message ?? "Failed to update reminder") as Error & { response?: { status: number; data: { success: boolean; message?: string } } };
        error.response = { status: 400, data: { success: false, message: res.data.message } };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: reminderKeys.lists(orgId) });
      queryClient.invalidateQueries({ queryKey: reminderKeys.detail(orgId, variables.reminderId) });
      if (variables.leadId) queryClient.invalidateQueries({ queryKey: leadKeys.detail(orgId, variables.leadId) });
      toast.success(response.message ?? "Reminder updated successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "updateReminder"));
    },
  });

  return {
    ...mutation,
    isUpdating: mutation.isPending,
  };
}

/* =========================
   useMarkReminderDone
   PATCH /v1/organizations/:orgId/reminders/:reminderId/done
   No request body.
========================= */

export function useMarkReminderDone(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({
      reminderId,
    }: {
      reminderId: string;
      leadId:     string | null;
    }) => {
      const res = await reminderService.markDone(orgId, reminderId);

      if (!res.data.success) {
        const error = new Error(res.data.message ?? "Failed to mark reminder as done") as Error & { response?: { status: number; data: { success: boolean; message?: string } } };
        error.response = { status: 400, data: { success: false, message: res.data.message } };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: reminderKeys.lists(orgId) });
      if (variables.leadId) queryClient.invalidateQueries({ queryKey: leadKeys.detail(orgId, variables.leadId) });
      toast.success(response.message ?? "Reminder marked as done.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "markReminderDone"));
    },
  });

  return {
    ...mutation,
    completedReminder: mutation.data?.data?.reminder ?? null,
    isMarking:         mutation.isPending,
  };
}

/* =========================
   useReopenReminder
   PATCH /v1/organizations/:orgId/reminders/:reminderId/reopen
   No request body.
========================= */

export function useReopenReminder(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({
      reminderId,
    }: {
      reminderId: string;
      leadId:     string | null;
    }) => {
      const res = await reminderService.reopen(orgId, reminderId);

      if (!res.data.success) {
        const error = new Error(res.data.message ?? "Failed to reopen reminder") as Error & { response?: { status: number; data: { success: boolean; message?: string } } };
        error.response = { status: 400, data: { success: false, message: res.data.message } };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: reminderKeys.lists(orgId) });
      if (variables.leadId) queryClient.invalidateQueries({ queryKey: leadKeys.detail(orgId, variables.leadId) });
      toast.success(response.message ?? "Reminder reopened successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "reopenReminder"));
    },
  });

  return {
    ...mutation,
    isReopening: mutation.isPending,
  };
}

/* =========================
   useDeleteReminder
   DELETE /v1/organizations/:orgId/reminders/:reminderId
========================= */

export function useDeleteReminder(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({
      reminderId,
    }: {
      reminderId: string;
      leadId:     string | null;
    }) => {
      const res = await reminderService.delete(orgId, reminderId);

      if (!res.data.success) {
        const error = new Error(res.data.message ?? "Failed to delete reminder") as Error & { response?: { status: number; data: { success: boolean; message?: string } } };
        error.response = { status: 400, data: { success: false, message: res.data.message } };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: reminderKeys.lists(orgId) });
      if (variables.leadId) queryClient.invalidateQueries({ queryKey: leadKeys.detail(orgId, variables.leadId) });
      toast.success(response.message ?? "Reminder deleted successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "deleteReminder"));
    },
  });

  return {
    ...mutation,
    isDeleting: mutation.isPending,
  };
}