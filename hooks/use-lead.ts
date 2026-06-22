import { useMutation, useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { ZodError, type ZodType } from "zod";
import { toast } from "sonner";
import {
  leadService,
  type ListLeadsParams,
  type CreateLeadPayload,
  type UpdateLeadPayload,
  type ChangeLeadStatusPayload,
  type VoidLeadPayload,
  type TransferLeadPayload,
  type BulkTransferLeadPayload,
  type BulkLeadPayload,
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
  listLeadsParamsSchema,
  createLeadPayloadSchema,
  updateLeadPayloadSchema,
  changeLeadStatusPayloadSchema,
  voidLeadPayloadSchema,
  transferLeadPayloadSchema,
  bulkTransferLeadPayloadSchema,
  createLeadNotePayloadSchema,
  createLeadReminderPayloadSchema,
  createLeadTaskPayloadSchema,
  attachLeadProductPayloadSchema,
  attachLeadTagPayloadSchema,
  bulkLeadPayloadSchema,
} from "@/types";
import { getUserFriendlyError } from "@/lib/errors";

export {
  type ListLeadsParams,
  type CreateLeadPayload,
  type UpdateLeadPayload,
  type ChangeLeadStatusPayload,
  type VoidLeadPayload,
  type TransferLeadPayload,
  type BulkTransferLeadPayload,
  type BulkLeadPayload,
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
  notes:      (orgId: string, id: string) => ["leads", orgId, id, "notes"] as const,
  reminders:  (orgId: string, id: string) => ["leads", orgId, id, "reminders"] as const,
  tasks:      (orgId: string, id: string) => ["leads", orgId, id, "tasks"] as const,
  products:   (orgId: string, id: string) => ["leads", orgId, id, "products"] as const,
  tags:       (orgId: string, id: string) => ["leads", orgId, id, "tags"] as const,
};

function toLeadApiError(message: string | undefined, fallback: string): Error {
  const error = new Error(message ?? fallback) as Error & {
    response: { status: number; data: { success: false; message: string | undefined } };
  };
  error.response = { status: 400, data: { success: false, message } };
  return error;
}

function formatZodError(error: ZodError): string {
  const issue = error.issues[0];
  if (!issue) return "Invalid lead payload";

  const path = issue.path.length > 0 ? `${issue.path.join(".")}: ` : "";
  return `${path}${issue.message}`;
}

function validateLeadPayload<T>(schema: ZodType<T>, payload: unknown): T {
  try {
    return schema.parse(payload);
  } catch (error) {
    if (error instanceof ZodError) {
      throw toLeadApiError(formatZodError(error), "Invalid lead payload");
    }
    throw error;
  }
}

/* =========================
   useLeads
   GET /v1/organizations/:orgId/leads
========================= */

export function useLeads(
  orgId: string,
  params?: ListLeadsParams,
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey:        [...leadKeys.lists(orgId), params] as const,
    queryFn:         () => leadService.list(
      orgId,
      params ? validateLeadPayload(listLeadsParamsSchema, params) : undefined
    ).then((res) => res.data),
    enabled:         (options?.enabled !== undefined ? options.enabled : true) && !!orgId,
    placeholderData: keepPreviousData,
    staleTime:       30 * 1000,
    select: (response) => {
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
    select: (response) => {
      if (!response.success || !response.data?.lead) return null;
      try {
        return toUILeadDetail(response.data.lead);
      } catch (err) {
        console.error("Error mapping lead in useLead select:", err);
        throw err;
      }
    },
  });
}

/* =========================
   useLeadActivities
   GET /v1/organizations/:orgId/leads/:id/activities
========================= */

/* =========================
   useTransferLead
   PATCH /v1/organizations/:orgId/leads/:leadId/transfer
========================= */

export function useTransferLead(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({
      leadId,
      payload,
    }: {
      leadId:  string;
      payload: TransferLeadPayload;
    }) => {
      const parsedPayload = validateLeadPayload(transferLeadPayloadSchema, payload);
      const res = await leadService.transfer(orgId, leadId, parsedPayload);
      if (!res.data.success) {
        throw toLeadApiError(res.data.message, "Failed to transfer lead");
      }
      return res.data;
    },
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: leadKeys.detail(orgId, variables.leadId) });
      queryClient.invalidateQueries({ queryKey: leadKeys.activities(orgId, variables.leadId) });
      queryClient.invalidateQueries({ queryKey: leadKeys.lists(orgId) });
      toast.success(response.message ?? "Lead transferred successfully.");
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "transferLead"));
    },
  });

  return {
    ...mutation,
    transferredLead: mutation.data?.data?.lead
      ? toUILeadWithProducts(mutation.data.data.lead)
      : null,
    isTransferring: mutation.isPending,
  };
}

/* =========================
   useBulkTransferLeads
   POST /v1/organizations/:orgId/leads/transfer
========================= */

export function useBulkTransferLeads(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: BulkTransferLeadPayload) => {
      const parsedPayload = validateLeadPayload(bulkTransferLeadPayloadSchema, payload);
      const res = await leadService.bulkTransfer(orgId, parsedPayload);
      if (!res.data.success) {
        throw toLeadApiError(res.data.message, "Bulk transfer failed");
      }
      return res.data;
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: leadKeys.lists(orgId) });
      const d = response.data;
      toast.success(
        response.message ??
        `Transfer completed: ${d.success_count} succeeded, ${d.failed_count} failed.`
      );
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "bulkTransferLeads"));
    },
  });

  return {
    ...mutation,
    bulkTransferResult: mutation.data?.data ?? null,
    isTransferring: mutation.isPending,
  };
}
export function useLeadActivities(orgId: string, id: string) {
  return useQuery({
    queryKey: leadKeys.activities(orgId, id),
    queryFn:  () => leadService.getActivities(orgId, id).then((res) => res.data),
    enabled:  !!orgId && !!id,
    select: (response) => {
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
   useLeadNotes
   GET /v1/organizations/:orgId/leads/:leadId/notes
========================= */

export function useLeadNotes(orgId: string, leadId: string) {
  return useQuery({
    queryKey: leadKeys.notes(orgId, leadId),
    queryFn:  () => leadService.listNotes(orgId, leadId).then((res) => res.data),
    enabled:  !!orgId && !!leadId,
    select:   (response) =>
      response.success ? (response.data?.notes ?? response.data?.rows ?? []).map(toUILeadNote) : [],
  });
}

/* =========================
   useLeadReminders
   GET /v1/organizations/:orgId/leads/:leadId/reminders
========================= */

export function useLeadReminders(orgId: string, leadId: string) {
  return useQuery({
    queryKey: leadKeys.reminders(orgId, leadId),
    queryFn:  () => leadService.listReminders(orgId, leadId).then((res) => res.data),
    enabled:  !!orgId && !!leadId,
    select:   (response) =>
      response.success ? (response.data?.reminders ?? response.data?.rows ?? []).map(toUILeadReminder) : [],
  });
}

/* =========================
   useLeadTasks
   GET /v1/organizations/:orgId/leads/:leadId/tasks
========================= */

export function useLeadTasks(orgId: string, leadId: string) {
  return useQuery({
    queryKey: leadKeys.tasks(orgId, leadId),
    queryFn:  () => leadService.listTasks(orgId, leadId).then((res) => res.data),
    enabled:  !!orgId && !!leadId,
    select:   (response) =>
      response.success ? (response.data?.tasks ?? response.data?.rows ?? []).map(toUILeadTask) : [],
  });
}

/* =========================
   useLeadProducts
   GET /v1/organizations/:orgId/leads/:leadId/products
========================= */

export function useLeadProducts(orgId: string, leadId: string) {
  return useQuery({
    queryKey: leadKeys.products(orgId, leadId),
    queryFn:  () => leadService.listProducts(orgId, leadId).then((res) => res.data),
    enabled:  !!orgId && !!leadId,
    select:   (response) =>
      response.success ? (response.data?.products ?? response.data?.rows ?? []).map(toUILeadProduct) : [],
  });
}

/* =========================
   useLeadTags
   GET /v1/organizations/:orgId/lead/:leadId/tags
========================= */

export function useLeadTags(orgId: string, leadId: string) {
  return useQuery({
    queryKey: leadKeys.tags(orgId, leadId),
    queryFn:  () => leadService.listTags(orgId, leadId).then((res) => res.data),
    enabled:  !!orgId && !!leadId,
    select:   (response) =>
      response.success ? (response.data?.tags ?? response.data?.rows ?? []).map(toUILeadTag) : [],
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
      const parsedPayload = validateLeadPayload(createLeadPayloadSchema, payload);
      const res = await leadService.create(orgId, parsedPayload);
      if (!res.data.success) {
        throw toLeadApiError(res.data.message, "Failed to create lead");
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
    createdLead: mutation.data?.data?.lead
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
      const parsedPayload = validateLeadPayload(updateLeadPayloadSchema, payload);
      const res = await leadService.update(orgId, id, parsedPayload);
      if (!res.data.success) {
        throw toLeadApiError(res.data.message, "Failed to update lead");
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
    updatedLead: mutation.data?.data?.lead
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
      const parsedPayload = validateLeadPayload(changeLeadStatusPayloadSchema, payload);
      const res = await leadService.updateStatus(orgId, leadId, parsedPayload);
      if (!res.data.success) {
        throw toLeadApiError(res.data.message, "Failed to update lead status");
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
    updatedLead: mutation.data?.data?.lead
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
    mutationFn: async ({
      leadId,
      payload,
    }: {
      leadId:   string;
      payload?: VoidLeadPayload;
    }) => {
      const parsedPayload = validateLeadPayload(voidLeadPayloadSchema, payload ?? {});
      const res = await leadService.void(orgId, leadId, parsedPayload);
      if (!res.data.success) {
        throw toLeadApiError(res.data.message, "Failed to void lead");
      }
      return res.data;
    },
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: leadKeys.detail(orgId, variables.leadId) });
      queryClient.invalidateQueries({ queryKey: leadKeys.lists(orgId) });
      toast.success(response.message ?? "Lead marked as void.");
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "voidLead"));
    },
  });

  return {
    ...mutation,
    voidedLead: mutation.data?.data?.lead
      ? toUILeadWithProducts(mutation.data.data.lead)
      : null,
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
      const res = await leadService.restore(orgId, leadId);
      if (!res.data.success) {
        throw toLeadApiError(res.data.message, "Failed to restore lead");
      }
      return res.data;
    },
    onSuccess: (response, leadId) => {
      queryClient.invalidateQueries({ queryKey: leadKeys.detail(orgId, leadId) });
      queryClient.invalidateQueries({ queryKey: leadKeys.lists(orgId) });
      toast.success(response.message ?? "Lead restored successfully.");
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "restoreLead"));
    },
  });

  return {
    ...mutation,
    restoredLead: mutation.data?.data?.lead
      ? toUILeadWithProducts(mutation.data.data.lead)
      : null,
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
      const res = await leadService.delete(orgId, leadId);
      if (!res.data.success) {
        throw toLeadApiError(res.data.message, "Failed to delete lead");
      }
      return res.data;
    },
    onSuccess: (response, leadId) => {
      queryClient.removeQueries({ queryKey: leadKeys.detail(orgId, leadId) });
      queryClient.invalidateQueries({ queryKey: leadKeys.lists(orgId) });
      toast.success(response.message ?? "Lead deleted successfully.");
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
      const parsedPayload = validateLeadPayload(createLeadNotePayloadSchema, payload);
      const res = await leadService.createNote(orgId, leadId, parsedPayload);
      if (!res.data.success) {
        throw toLeadApiError(res.data.message, "Failed to create note");
      }
      return res.data;
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: leadKeys.detail(orgId, leadId) });
      queryClient.invalidateQueries({ queryKey: leadKeys.notes(orgId, leadId) });
      toast.success(response.message ?? "Note added successfully.");
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "createNote"));
    },
  });

  return {
    ...mutation,
    createdNote: mutation.data?.data?.note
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
    // Uses leadService.createReminder — not reminderService.createForLead
    mutationFn: async (payload: CreateLeadReminderPayload) => {
      const parsedPayload = validateLeadPayload(createLeadReminderPayloadSchema, payload);
      const res = await leadService.createReminder(orgId, leadId, parsedPayload);
      if (!res.data.success) {
        throw toLeadApiError(res.data.message, "Failed to create reminder");
      }
      return res.data;
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: leadKeys.detail(orgId, leadId) });
      queryClient.invalidateQueries({ queryKey: leadKeys.reminders(orgId, leadId) });
      toast.success(response.message ?? "Reminder created successfully.");
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "createReminder"));
    },
  });

  return {
    ...mutation,
    createdReminder: mutation.data?.data?.reminder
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
    // Uses leadService.createTask — not taskService.createForLead
    mutationFn: async (payload: CreateLeadTaskPayload) => {
      const parsedPayload = validateLeadPayload(createLeadTaskPayloadSchema, payload);
      const res = await leadService.createTask(orgId, leadId, parsedPayload);
      if (!res.data.success) {
        throw toLeadApiError(res.data.message, "Failed to create task");
      }
      return res.data;
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: leadKeys.detail(orgId, leadId) });
      queryClient.invalidateQueries({ queryKey: leadKeys.tasks(orgId, leadId) });
      toast.success(response.message ?? "Task created successfully.");
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "createTask"));
    },
  });

  return {
    ...mutation,
    createdTask: mutation.data?.data?.task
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
      const parsedPayload = validateLeadPayload(attachLeadProductPayloadSchema, payload);
      const res = await leadService.attachProduct(orgId, leadId, parsedPayload);
      if (!res.data.success) {
        throw toLeadApiError(res.data.message, "Failed to attach product");
      }
      return res.data;
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: leadKeys.detail(orgId, leadId) });
      queryClient.invalidateQueries({ queryKey: leadKeys.products(orgId, leadId) });
      queryClient.invalidateQueries({ queryKey: leadKeys.lists(orgId) });
      toast.success(response.message ?? "Product added successfully.");
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "attachProduct"));
    },
  });

  return {
    ...mutation,
    attachedProduct: mutation.data?.data?.product
      ? toUILeadProduct(mutation.data.data.product)
      : null,
    isAttaching: mutation.isPending,
  };
}

/* =========================
   useRemoveLeadProduct
   DELETE /v1/organizations/:orgId/leads/:leadId/products/:productId
========================= */

export function useRemoveLeadProduct(orgId: string, leadId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (productId: string) => {
      const res = await leadService.removeProduct(orgId, leadId, productId);
      if (!res.data.success) {
        throw toLeadApiError(res.data.message, "Failed to remove product");
      }
      return res.data;
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: leadKeys.detail(orgId, leadId) });
      queryClient.invalidateQueries({ queryKey: leadKeys.lists(orgId) });
      toast.success(response.message ?? "Product removed successfully.");
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "removeProduct"));
    },
  });

  return {
    ...mutation,
    isRemoving: mutation.isPending,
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
      const parsedPayload = validateLeadPayload(attachLeadTagPayloadSchema, payload);
      const res = await leadService.attachTag(orgId, leadId, parsedPayload);
      if (!res.data.success) {
        throw toLeadApiError(res.data.message, "Failed to attach tag");
      }
      return res.data;
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: leadKeys.detail(orgId, leadId) });
      queryClient.invalidateQueries({ queryKey: leadKeys.tags(orgId, leadId) });
      queryClient.invalidateQueries({ queryKey: leadKeys.lists(orgId) });
      toast.success(response.message ?? "Tag added successfully.");
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "attachTag"));
    },
  });

  return {
    ...mutation,
    attachedTags: mutation.data?.data?.tags
      ? mutation.data.data.tags.map(toUILeadTag)
      : [],
    isAttaching: mutation.isPending,
  };
}

/* =========================
   useRemoveLeadTag
   DELETE /v1/organizations/:orgId/leads/:leadId/tags/:tagId
========================= */

export function useRemoveLeadTag(orgId: string, leadId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (tagId: string) => {
      const res = await leadService.removeTag(orgId, leadId, tagId);
      if (!res.data.success) {
        throw toLeadApiError(res.data.message, "Failed to remove tag");
      }
      return res.data;
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: leadKeys.detail(orgId, leadId) });
      queryClient.invalidateQueries({ queryKey: leadKeys.lists(orgId) });
      toast.success(response.message ?? "Tag removed successfully.");
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "removeTag"));
    },
  });

  return {
    ...mutation,
    isRemoving: mutation.isPending,
  };
}

/* =========================
   useBulkLeadAction
   POST /v1/organizations/:orgId/leads/bulk
   Supports: assign, add_tag, change_stage, set_reminder, void
========================= */

export function useBulkLeadAction(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    // res.data → ApiResponse<BulkLeadData>
    // = { success, message, data: { action, total, success_count, failed_count, results[] } }
    mutationFn: async (payload: BulkLeadPayload) => {
      const parsedPayload = validateLeadPayload(bulkLeadPayloadSchema, payload);
      const res = await leadService.bulk(orgId, parsedPayload);
      if (!res.data.success) {
        throw toLeadApiError(res.data.message, "Bulk action failed");
      }
      return res.data;
    },
    onSuccess: (response) => {
      // Invalidate list so changes are reflected immediately
      queryClient.invalidateQueries({ queryKey: leadKeys.lists(orgId) });
      const d = response.data;
      toast.success(
        response.message ??
        `Bulk action completed: ${d.success_count} succeeded, ${d.failed_count} failed.`
      );
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "bulkLeadAction"));
    },
  });

  return {
    ...mutation,
    bulkResult: mutation.data?.data ?? null,
    isProcessing: mutation.isPending,
  };
}
