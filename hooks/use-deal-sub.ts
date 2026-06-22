import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getUserFriendlyError } from "@/lib/errors";
import { dealKeys } from "@/hooks/use-deal";
import { dealService } from "@/services/deal-service";
import { taskService } from "@/services/task-service";
import { reminderService } from "@/services/reminder-service";
import {
  toUIDealProduct,
  type AttachDealTagPayload,
  type CreateDealNotePayload,
  type CreateDealProductPayload,
  type CreateDealReminderPayload,
  type CreateDealTaskPayload,
} from "@/types";

export const dealSubKeys = {
  tasks:      (orgId: string, dealId: string) => ["deals", orgId, dealId, "tasks"] as const,
  reminders:  (orgId: string, dealId: string) => ["deals", orgId, dealId, "reminders"] as const,
  notes:      (orgId: string, dealId: string) => ["deals", orgId, dealId, "notes"] as const,
  activities: (orgId: string, dealId: string) => ["deals", orgId, dealId, "activities"] as const,
  products:   (orgId: string, dealId: string) => ["deals", orgId, dealId, "products"] as const,
  tags:       (orgId: string, dealId: string) => ["deals", orgId, dealId, "tags"] as const,
};

function toDealApiError(message: string | undefined, fallback: string): Error {
  const error = new Error(message ?? fallback) as Error & {
    response: { status: number; data: { success: false; message: string | undefined } };
  };
  error.response = { status: 400, data: { success: false, message } };
  return error;
}

/* =========================
   Queries
========================= */

export function useDealTasks(orgId: string, dealId: string) {
  return useQuery({
    queryKey: dealSubKeys.tasks(orgId, dealId),
    queryFn:  () =>
      dealService.getTasks(orgId, dealId).then((res) => res.data),
    enabled: !!orgId && !!dealId,
    select: (response) => {
      const rows = response.success ? response.data?.rows ?? response.data?.tasks ?? [] : [];
      return {
        rows,
        total: response.success ? response.data?.total ?? rows.length : 0,
      };
    },
  });
}

export function useDealReminders(orgId: string, dealId: string) {
  return useQuery({
    queryKey: dealSubKeys.reminders(orgId, dealId),
    queryFn:  () =>
      dealService.getReminders(orgId, dealId).then((res) => res.data),
    enabled: !!orgId && !!dealId,
    select: (response) =>
      response.success ? response.data?.reminders ?? response.data?.rows ?? [] : [],
  });
}

export function useDealNotes(orgId: string, dealId: string) {
  return useQuery({
    queryKey: dealSubKeys.notes(orgId, dealId),
    queryFn:  () =>
      dealService.getNotes(orgId, dealId).then((res) => res.data),
    enabled: !!orgId && !!dealId,
    select: (response) => response.success ? response.data?.notes ?? response.data?.rows ?? [] : [],
  });
}

export function useDealActivities(orgId: string, dealId: string) {
  return useQuery({
    queryKey: dealSubKeys.activities(orgId, dealId),
    queryFn:  () =>
      dealService.getActivities(orgId, dealId).then((res) => res.data),
    enabled: !!orgId && !!dealId,
    select: (response) => {
      const activities = response.success
        ? response.data?.activities ?? response.data?.rows ?? []
        : [];

      return {
        activities,
        pagination: response.success ? response.data?.pagination ?? null : null,
      };
    },
  });
}

export function useDealProducts(orgId: string, dealId: string) {
  return useQuery({
    queryKey: dealSubKeys.products(orgId, dealId),
    queryFn:  () =>
      dealService.getProducts(orgId, dealId).then((res) => res.data),
    enabled: !!orgId && !!dealId,
    select: (response) =>
      response.success ? (response.data?.products ?? response.data?.rows ?? []).map(toUIDealProduct) : [],
  });
}

export function useDealTags(orgId: string, dealId: string) {
  return useQuery({
    queryKey: dealSubKeys.tags(orgId, dealId),
    queryFn:  () =>
      dealService.getTags(orgId, dealId).then((res) => res.data),
    enabled: !!orgId && !!dealId,
    select: (response) =>
      response.success ? response.data?.tags ?? response.data?.rows ?? [] : [],
  });
}

/* =========================
   Mutations
========================= */

export function useCreateDealTask(orgId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ dealId, payload }: { dealId: string; payload: CreateDealTaskPayload }) => {
      const res = await dealService.createTask(orgId, dealId, payload);
      if (!res.data.success) throw toDealApiError(res.data.message, "Failed to create task");
      return res.data;
    },
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: dealKeys.detail(orgId, variables.dealId) });
      queryClient.invalidateQueries({ queryKey: dealSubKeys.tasks(orgId, variables.dealId) });
      queryClient.invalidateQueries({ queryKey: dealSubKeys.activities(orgId, variables.dealId) });
      toast.success(response.message ?? "Task created successfully.");
    },
    onError: (error) => toast.error(getUserFriendlyError(error, "createDealTask")),
  });
}

export function useMarkDealTaskDone(orgId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ taskId }: { taskId: string; dealId: string }) => {
      const res = await taskService.markDone(orgId, taskId);
      if (!res.data.success) throw toDealApiError(res.data.message, "Failed to mark task as done");
      return res.data;
    },
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: dealKeys.detail(orgId, variables.dealId) });
      queryClient.invalidateQueries({ queryKey: dealSubKeys.tasks(orgId, variables.dealId) });
      queryClient.invalidateQueries({ queryKey: dealSubKeys.activities(orgId, variables.dealId) });
      toast.success(response.message ?? "Task marked as done.");
    },
    onError: (error) => toast.error(getUserFriendlyError(error, "markDealTaskDone")),
  });
}

export function useReopenDealTask(orgId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ taskId }: { taskId: string; dealId: string }) => {
      const res = await taskService.reopen(orgId, taskId);
      if (!res.data.success) throw toDealApiError(res.data.message, "Failed to reopen task");
      return res.data;
    },
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: dealKeys.detail(orgId, variables.dealId) });
      queryClient.invalidateQueries({ queryKey: dealSubKeys.tasks(orgId, variables.dealId) });
      queryClient.invalidateQueries({ queryKey: dealSubKeys.activities(orgId, variables.dealId) });
      toast.success(response.message ?? "Task reopened successfully.");
    },
    onError: (error) => toast.error(getUserFriendlyError(error, "reopenDealTask")),
  });
}

export function useCreateDealReminder(orgId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      dealId,
      payload,
    }: {
      dealId: string;
      payload: CreateDealReminderPayload;
    }) => {
      const res = await dealService.createReminder(orgId, dealId, payload);
      if (!res.data.success) throw toDealApiError(res.data.message, "Failed to create reminder");
      return res.data;
    },
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: dealKeys.detail(orgId, variables.dealId) });
      queryClient.invalidateQueries({ queryKey: dealSubKeys.reminders(orgId, variables.dealId) });
      queryClient.invalidateQueries({ queryKey: dealSubKeys.activities(orgId, variables.dealId) });
      toast.success(response.message ?? "Reminder created successfully.");
    },
    onError: (error) => toast.error(getUserFriendlyError(error, "createDealReminder")),
  });
}

export function useMarkDealReminderDone(orgId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ reminderId }: { reminderId: string; dealId: string }) => {
      const res = await reminderService.markDone(orgId, reminderId);
      if (!res.data.success) throw toDealApiError(res.data.message, "Failed to mark reminder as done");
      return res.data;
    },
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: dealKeys.detail(orgId, variables.dealId) });
      queryClient.invalidateQueries({ queryKey: dealSubKeys.reminders(orgId, variables.dealId) });
      queryClient.invalidateQueries({ queryKey: dealSubKeys.activities(orgId, variables.dealId) });
      toast.success(response.message ?? "Reminder marked as done.");
    },
    onError: (error) => toast.error(getUserFriendlyError(error, "markDealReminderDone")),
  });
}

export function useReopenDealReminder(orgId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ reminderId }: { reminderId: string; dealId: string }) => {
      const res = await reminderService.reopen(orgId, reminderId);
      if (!res.data.success) throw toDealApiError(res.data.message, "Failed to reopen reminder");
      return res.data;
    },
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: dealKeys.detail(orgId, variables.dealId) });
      queryClient.invalidateQueries({ queryKey: dealSubKeys.reminders(orgId, variables.dealId) });
      queryClient.invalidateQueries({ queryKey: dealSubKeys.activities(orgId, variables.dealId) });
      toast.success(response.message ?? "Reminder reopened successfully.");
    },
    onError: (error) => toast.error(getUserFriendlyError(error, "reopenDealReminder")),
  });
}

export function useCreateDealNote(orgId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ dealId, payload }: { dealId: string; payload: CreateDealNotePayload }) => {
      const res = await dealService.createNote(orgId, dealId, payload);
      if (!res.data.success) throw toDealApiError(res.data.message, "Failed to create note");
      return res.data;
    },
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: dealKeys.detail(orgId, variables.dealId) });
      queryClient.invalidateQueries({ queryKey: dealSubKeys.notes(orgId, variables.dealId) });
      queryClient.invalidateQueries({ queryKey: dealSubKeys.activities(orgId, variables.dealId) });
      toast.success(response.message ?? "Note added successfully.");
    },
    onError: (error) => toast.error(getUserFriendlyError(error, "createDealNote")),
  });
}

export function useAttachDealTag(orgId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ dealId, payload }: { dealId: string; payload: AttachDealTagPayload }) => {
      const res = await dealService.addTag(orgId, dealId, payload);
      if (!res.data.success) throw toDealApiError(res.data.message, "Failed to attach tag");
      return res.data;
    },
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: dealKeys.detail(orgId, variables.dealId) });
      queryClient.invalidateQueries({ queryKey: dealSubKeys.tags(orgId, variables.dealId) });
      queryClient.invalidateQueries({ queryKey: dealSubKeys.activities(orgId, variables.dealId) });
      toast.success(response.message ?? "Tag added successfully.");
    },
    onError: (error) => toast.error(getUserFriendlyError(error, "attachDealTag")),
  });
}

export function useDetachDealTag(orgId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ dealId, tagId }: { dealId: string; tagId: string }) => {
      const res = await dealService.removeTag(orgId, dealId, tagId);
      if (!res.data.success) throw toDealApiError(res.data.message, "Failed to remove tag");
      return res.data;
    },
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: dealKeys.detail(orgId, variables.dealId) });
      queryClient.invalidateQueries({ queryKey: dealSubKeys.tags(orgId, variables.dealId) });
      queryClient.invalidateQueries({ queryKey: dealSubKeys.activities(orgId, variables.dealId) });
      toast.success(response.message ?? "Tag removed successfully.");
    },
    onError: (error) => toast.error(getUserFriendlyError(error, "detachDealTag")),
  });
}

export function useCreateDealProduct(orgId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      dealId,
      payload,
    }: {
      dealId: string;
      payload: CreateDealProductPayload;
    }) => {
      const res = await dealService.addProduct(orgId, dealId, payload);
      if (!res.data.success) throw toDealApiError(res.data.message, "Failed to add product");
      return res.data;
    },
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: dealKeys.detail(orgId, variables.dealId) });
      queryClient.invalidateQueries({ queryKey: dealSubKeys.products(orgId, variables.dealId) });
      queryClient.invalidateQueries({ queryKey: dealSubKeys.activities(orgId, variables.dealId) });
      toast.success(response.message ?? "Product added successfully.");
    },
    onError: (error) => toast.error(getUserFriendlyError(error, "createDealProduct")),
  });
}

export function useDeleteDealProduct(orgId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ dealId, productId }: { dealId: string; productId: string }) => {
      const res = await dealService.removeProduct(orgId, dealId, productId);
      if (!res.data.success) throw toDealApiError(res.data.message, "Failed to remove product");
      return res.data;
    },
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: dealKeys.detail(orgId, variables.dealId) });
      queryClient.invalidateQueries({ queryKey: dealSubKeys.products(orgId, variables.dealId) });
      queryClient.invalidateQueries({ queryKey: dealSubKeys.activities(orgId, variables.dealId) });
      toast.success(response.message ?? "Product removed successfully.");
    },
    onError: (error) => toast.error(getUserFriendlyError(error, "deleteDealProduct")),
  });
}
















