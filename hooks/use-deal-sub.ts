import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import { getUserFriendlyError } from "@/lib/errors";
import { dealKeys } from "@/hooks/use-deal";
import type { ApiResponse } from "@/types/api";
import type { UIDealProduct } from "@/types";

export interface DealTaskData {
  id: string;
  title: string;
  description?: string | null;
  due_at?: string | null;
  status: string;
  priority?: string | null;
  assigned_to?: string | null;
}

export interface DealReminderData {
  id: string;
  title: string;
  description?: string | null;
  remind_at?: string | null;
  status: string;
  assigned_to?: string | null;
}

export interface DealNoteData {
  id: string;
  content: string;
  created_at: string;
  created_by_name?: string | null;
}

interface DealNoteWrapper {
  note?: DealNoteData | DealNoteWrapper;
  content?: string | DealNoteData | DealNoteWrapper;
  id?: string;
  created_at?: string;
  created_by_name?: string | null;
}

export interface DealActivityData {
  id?: string;
  action: string;
  description: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface CreateDealTaskPayload {
  title: string;
  description?: string;
  due_at?: string;
  priority?: string;
  assigned_to?: string;
}

export interface CreateDealReminderPayload {
  title: string;
  description?: string;
  remind_at?: string;
  assigned_to?: string;
}

export interface CreateDealNotePayload {
  content: string;
}

export interface AttachDealTagPayload {
  tag_id: string;
}

export interface CreateDealProductPayload {
  product_id: string;
  quantity?: number;
  unit_price?: number;
  discount?: number;
  note?: string;
}

interface DealTaskListData {
  rows?: DealTaskData[];
  tasks?: DealTaskData[];
  total?: number;
}

interface DealReminderListData {
  reminders?: DealReminderData[];
  rows?: DealReminderData[];
}

interface DealNoteListData {
  notes?: Array<DealNoteData | DealNoteWrapper>;
  note?: DealNoteData | DealNoteWrapper;
  rows?: Array<DealNoteData | DealNoteWrapper>;
}

interface DealActivityListData {
  activities?: DealActivityData[];
  rows?: DealActivityData[];
}

interface DealProductListData {
  products?: UIDealProduct[];
  rows?: UIDealProduct[];
}

export const dealSubKeys = {
  tasks:      (orgId: string, dealId: string) => ["deals", orgId, dealId, "tasks"] as const,
  reminders:  (orgId: string, dealId: string) => ["deals", orgId, dealId, "reminders"] as const,
  notes:      (orgId: string, dealId: string) => ["deals", orgId, dealId, "notes"] as const,
  activities: (orgId: string, dealId: string) => ["deals", orgId, dealId, "activities"] as const,
  products:   (orgId: string, dealId: string) => ["deals", orgId, dealId, "products"] as const,
};

function toApiError(message: string | undefined, fallback: string): Error {
  const error = new Error(message ?? fallback) as Error & {
    response: { status: number; data: { success: false; message: string | undefined } };
  };
  error.response = { status: 400, data: { success: false, message } };
  return error;
}

function invalidateDealDetail(queryClient: ReturnType<typeof useQueryClient>, orgId: string, dealId: string) {
  queryClient.invalidateQueries({ queryKey: dealKeys.detail(orgId, dealId) });
}

function toStringValue(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function unwrapDealNote(value: DealNoteData | DealNoteWrapper): DealNoteData {
  if ("note" in value && value.note) {
    return unwrapDealNote(value.note);
  }

  if (value.content && typeof value.content === "object") {
    return unwrapDealNote(value.content);
  }

  return {
    id: toStringValue(value.id),
    content: toStringValue(value.content),
    created_at: toStringValue(value.created_at, new Date().toISOString()),
    created_by_name: typeof value.created_by_name === "string" ? value.created_by_name : null,
  };
}

function normalizeDealNotes(
  data: DealNoteListData | Array<DealNoteData | DealNoteWrapper> | DealNoteData | DealNoteWrapper | undefined,
): DealNoteData[] {
  if (!data) return [];
  if (Array.isArray(data)) return data.map(unwrapDealNote);
  if ("notes" in data && Array.isArray(data.notes)) return data.notes.map(unwrapDealNote);
  if ("rows" in data && Array.isArray(data.rows)) return data.rows.map(unwrapDealNote);
  if ("note" in data && data.note) return [unwrapDealNote(data.note)];
  if ("content" in data) return [unwrapDealNote(data)];
  return [];
}

/* =========================
   Queries
========================= */

export function useDealTasks(orgId: string, dealId: string) {
  return useQuery({
    queryKey: dealSubKeys.tasks(orgId, dealId),
    queryFn:  () =>
      api
        .get<ApiResponse<DealTaskListData>>(API_ENDPOINTS.DEALS.TASKS(orgId, dealId))
        .then((res) => res.data),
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
      api
        .get<ApiResponse<DealReminderListData>>(API_ENDPOINTS.DEALS.REMINDERS(orgId, dealId))
        .then((res) => res.data),
    enabled: !!orgId && !!dealId,
    select: (response) =>
      response.success ? response.data?.reminders ?? response.data?.rows ?? [] : [],
  });
}

export function useDealNotes(orgId: string, dealId: string) {
  return useQuery({
    queryKey: dealSubKeys.notes(orgId, dealId),
    queryFn:  () =>
      api
        .get<ApiResponse<DealNoteListData | Array<DealNoteData | DealNoteWrapper> | DealNoteData | DealNoteWrapper>>(
          API_ENDPOINTS.DEALS.NOTES(orgId, dealId),
        )
        .then((res) => res.data),
    enabled: !!orgId && !!dealId,
    select: (response) => (response.success ? normalizeDealNotes(response.data) : []),
  });
}

export function useDealActivities(orgId: string, dealId: string) {
  return useQuery({
    queryKey: dealSubKeys.activities(orgId, dealId),
    queryFn:  () =>
      api
        .get<ApiResponse<DealActivityListData>>(API_ENDPOINTS.DEALS.ACTIVITIES(orgId, dealId))
        .then((res) => res.data),
    enabled: !!orgId && !!dealId,
    select: (response) =>
      response.success ? response.data?.activities ?? response.data?.rows ?? [] : [],
  });
}

export function useDealProducts(orgId: string, dealId: string) {
  return useQuery({
    queryKey: dealSubKeys.products(orgId, dealId),
    queryFn:  () =>
      api
        .get<ApiResponse<DealProductListData>>(API_ENDPOINTS.DEALS.ADD_PRODUCT(orgId, dealId))
        .then((res) => res.data),
    enabled: !!orgId && !!dealId,
    select: (response) =>
      response.success ? response.data?.products ?? response.data?.rows ?? [] : [],
  });
}

/* =========================
   Mutations
========================= */

export function useCreateDealTask(orgId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ dealId, payload }: { dealId: string; payload: CreateDealTaskPayload }) => {
      const res = await api.post<ApiResponse<{ task: DealTaskData }>>(
        API_ENDPOINTS.DEALS.TASKS(orgId, dealId),
        payload,
      );
      if (!res.data.success) throw toApiError(res.data.message, "Failed to create task");
      return res.data;
    },
    onSuccess: (response, variables) => {
      invalidateDealDetail(queryClient, orgId, variables.dealId);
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
      const res = await api.patch<ApiResponse<{ task: DealTaskData }>>(
        API_ENDPOINTS.TASKS.MARK_DONE(orgId, taskId),
      );
      if (!res.data.success) throw toApiError(res.data.message, "Failed to mark task as done");
      return res.data;
    },
    onSuccess: (response, variables) => {
      invalidateDealDetail(queryClient, orgId, variables.dealId);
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
      const res = await api.patch<ApiResponse<{ task: DealTaskData }>>(
        API_ENDPOINTS.TASKS.REOPEN(orgId, taskId),
      );
      if (!res.data.success) throw toApiError(res.data.message, "Failed to reopen task");
      return res.data;
    },
    onSuccess: (response, variables) => {
      invalidateDealDetail(queryClient, orgId, variables.dealId);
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
      const res = await api.post<ApiResponse<{ reminder: DealReminderData }>>(
        API_ENDPOINTS.DEALS.REMINDERS(orgId, dealId),
        payload,
      );
      if (!res.data.success) throw toApiError(res.data.message, "Failed to create reminder");
      return res.data;
    },
    onSuccess: (response, variables) => {
      invalidateDealDetail(queryClient, orgId, variables.dealId);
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
      const res = await api.patch<ApiResponse<{ reminder: DealReminderData }>>(
        API_ENDPOINTS.REMINDERS.MARK_DONE(orgId, reminderId),
      );
      if (!res.data.success) throw toApiError(res.data.message, "Failed to mark reminder as done");
      return res.data;
    },
    onSuccess: (response, variables) => {
      invalidateDealDetail(queryClient, orgId, variables.dealId);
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
      const res = await api.patch<ApiResponse<{ reminder: DealReminderData }>>(
        API_ENDPOINTS.REMINDERS.REOPEN(orgId, reminderId),
      );
      if (!res.data.success) throw toApiError(res.data.message, "Failed to reopen reminder");
      return res.data;
    },
    onSuccess: (response, variables) => {
      invalidateDealDetail(queryClient, orgId, variables.dealId);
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
      const res = await api.post<ApiResponse<{ note: DealNoteData }>>(
        API_ENDPOINTS.DEALS.NOTES(orgId, dealId),
        payload,
      );
      if (!res.data.success) throw toApiError(res.data.message, "Failed to create note");
      return res.data;
    },
    onSuccess: (response, variables) => {
      invalidateDealDetail(queryClient, orgId, variables.dealId);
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
      const res = await api.post<ApiResponse<Record<string, never>>>(
        API_ENDPOINTS.DEALS.ADD_TAG(orgId, dealId),
        payload,
      );
      if (!res.data.success) throw toApiError(res.data.message, "Failed to attach tag");
      return res.data;
    },
    onSuccess: (response, variables) => {
      invalidateDealDetail(queryClient, orgId, variables.dealId);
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
      const res = await api.delete<ApiResponse<Record<string, never>>>(
        API_ENDPOINTS.DEALS.REMOVE_TAG(orgId, dealId, tagId),
      );
      if (!res.data.success) throw toApiError(res.data.message, "Failed to remove tag");
      return res.data;
    },
    onSuccess: (response, variables) => {
      invalidateDealDetail(queryClient, orgId, variables.dealId);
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
      const res = await api.post<ApiResponse<{ product: UIDealProduct }>>(
        API_ENDPOINTS.DEALS.ADD_PRODUCT(orgId, dealId),
        payload,
      );
      if (!res.data.success) throw toApiError(res.data.message, "Failed to add product");
      return res.data;
    },
    onSuccess: (response, variables) => {
      invalidateDealDetail(queryClient, orgId, variables.dealId);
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
      const res = await api.delete<ApiResponse<Record<string, never>>>(
        API_ENDPOINTS.DEALS.REMOVE_PRODUCT(orgId, dealId, productId),
      );
      if (!res.data.success) throw toApiError(res.data.message, "Failed to remove product");
      return res.data;
    },
    onSuccess: (response, variables) => {
      invalidateDealDetail(queryClient, orgId, variables.dealId);
      queryClient.invalidateQueries({ queryKey: dealSubKeys.products(orgId, variables.dealId) });
      queryClient.invalidateQueries({ queryKey: dealSubKeys.activities(orgId, variables.dealId) });
      toast.success(response.message ?? "Product removed successfully.");
    },
    onError: (error) => toast.error(getUserFriendlyError(error, "deleteDealProduct")),
  });
}
