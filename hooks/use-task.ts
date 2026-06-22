import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  taskService,
  type ListTasksParams,
  type CreateTaskPayload,
  type UpdateTaskPayload,
} from "@/services/task-service";
import { getUserFriendlyError } from "@/lib/errors";
import { leadKeys } from "@/hooks/use-lead";
import { toUITask } from "@/types";

export { type ListTasksParams, type CreateTaskPayload, type UpdateTaskPayload };

/* =========================
   Query Keys
========================= */

export const taskKeys = {
  all:    (orgId: string) => ["tasks", orgId] as const,
  lists:  (orgId: string) => ["tasks", orgId, "list"] as const,
  detail: (orgId: string, taskId: string) => ["tasks", orgId, taskId] as const,
};

function toTaskApiError(message: string | undefined, fallback: string): Error {
  const error = new Error(message ?? fallback) as Error & {
    response: { status: number; data: { success: false; message: string } };
  };
  error.response = { status: 400, data: { success: false, message: message ?? fallback } };
  return error;
}

/* =========================
   useTasks
   GET /v1/organizations/:orgId/tasks
========================= */

export function useTasks(orgId: string, params?: ListTasksParams) {
  return useQuery({
    queryKey: [...taskKeys.lists(orgId), params] as const,
    queryFn:  () => taskService.list(orgId, params).then((res) => res.data),
    enabled:  !!orgId,
    select:   (response) => {
      if (!response.success || !response.data?.tasks) {
        return { tasks: [], pagination: null, tab_counts: null };
      }
      return {
        tasks:      response.data.tasks.map(toUITask),
        pagination: response.data.pagination,
        tab_counts: response.data.tab_counts,
      };
    },
  });
}

/* =========================
   useTask
   GET /v1/organizations/:orgId/tasks/:taskId
========================= */

export function useTask(orgId: string, taskId: string) {
  return useQuery({
    queryKey: taskKeys.detail(orgId, taskId),
    queryFn:  () => taskService.getById(orgId, taskId).then((res) => res.data),
    enabled:  !!orgId && !!taskId,
    select:   (response) => {
      if (!response.success || !response.data?.task) return null;
      return toUITask(response.data.task);
    },
  });
}

/* =========================
   useCreateTask
   POST /v1/organizations/:orgId/tasks
========================= */

export function useCreateTask(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: CreateTaskPayload) => {
      const res = await taskService.create(orgId, payload);

      if (!res.data.success) {
        throw toTaskApiError(res.data.message, "Failed to create task");
      }

      return { data: res.data, leadId: payload.lead_id };
    },

    onSuccess: ({ data, leadId }) => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists(orgId) });
      queryClient.invalidateQueries({ queryKey: leadKeys.detail(orgId, leadId) });
      toast.success(data.message ?? "Task created successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "createTask"));
    },
  });

  return {
    ...mutation,
    isCreating: mutation.isPending,
  };
}

/* =========================
   useUpdateTask
   PATCH /v1/organizations/:orgId/tasks/:taskId
========================= */

export function useUpdateTask(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({
      taskId,
      payload,
    }: {
      taskId:  string;
      leadId:  string;
      payload: UpdateTaskPayload;
    }) => {
      const res = await taskService.update(orgId, taskId, payload);

      if (!res.data.success) {
        throw toTaskApiError(res.data.message, "Failed to update task");
      }

      return res.data;
    },

    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists(orgId) });
      queryClient.invalidateQueries({ queryKey: taskKeys.detail(orgId, variables.taskId) });
      queryClient.invalidateQueries({ queryKey: leadKeys.detail(orgId, variables.leadId) });
      toast.success(response.message ?? "Task updated successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "updateTask"));
    },
  });

  return {
    ...mutation,
    isUpdating: mutation.isPending,
  };
}

/* =========================
   useMarkTaskDone
   PATCH /v1/organizations/:orgId/tasks/:taskId/done
========================= */

export function useMarkTaskDone(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({
      taskId,
    }: {
      taskId: string;
      leadId: string;
    }) => {
      const res = await taskService.markDone(orgId, taskId);

      if (!res.data.success) {
        throw toTaskApiError(res.data.message, "Failed to mark task as done");
      }

      return res.data;
    },

    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists(orgId) });
      queryClient.invalidateQueries({ queryKey: taskKeys.detail(orgId, variables.taskId) });
      queryClient.invalidateQueries({ queryKey: leadKeys.detail(orgId, variables.leadId) });
      toast.success(response.message ?? "Task marked as done.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "markTaskDone"));
    },
  });

  return {
    ...mutation,
    isMarking: mutation.isPending,
  };
}

/* =========================
   useReopenTask
   PATCH /v1/organizations/:orgId/tasks/:taskId/reopen
========================= */

export function useReopenTask(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({
      taskId,
    }: {
      taskId: string;
      leadId: string;
    }) => {
      const res = await taskService.reopen(orgId, taskId);

      if (!res.data.success) {
        throw toTaskApiError(res.data.message, "Failed to reopen task");
      }

      return res.data;
    },

    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists(orgId) });
      queryClient.invalidateQueries({ queryKey: taskKeys.detail(orgId, variables.taskId) });
      queryClient.invalidateQueries({ queryKey: leadKeys.detail(orgId, variables.leadId) });
      toast.success(response.message ?? "Task reopened successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "reopenTask"));
    },
  });

  return {
    ...mutation,
    isReopening: mutation.isPending,
  };
}

/* =========================
   useDeleteTask
   DELETE /v1/organizations/:orgId/tasks/:taskId
========================= */

export function useDeleteTask(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({
      taskId,
    }: {
      taskId: string;
      leadId: string;
    }) => {
      const res = await taskService.delete(orgId, taskId);

      if (!res.data.success) {
        throw toTaskApiError(res.data.message, "Failed to delete task");
      }

      return res.data;
    },

    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists(orgId) });
      queryClient.invalidateQueries({ queryKey: taskKeys.detail(orgId, variables.taskId) });
      queryClient.invalidateQueries({ queryKey: leadKeys.detail(orgId, variables.leadId) });
      toast.success(response.message ?? "Task deleted successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "deleteTask"));
    },
  });

  return {
    ...mutation,
    isDeleting: mutation.isPending,
  };
}
