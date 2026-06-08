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

export { type ListTasksParams, type CreateTaskPayload, type UpdateTaskPayload };

/* =========================
   Query Keys
========================= */

export const taskKeys = {
  all:    (orgId: string) => ["tasks", orgId] as const,
  lists:  (orgId: string) => ["tasks", orgId, "list"] as const,
  detail: (orgId: string, taskId: string) => ["tasks", orgId, taskId] as const,
};

/* =========================
   useTasks
   GET /v1/organizations/:orgId/tasks
   Returns all tasks across the org — used for "My Tasks" dashboard view.
========================= */

export function useTasks(orgId: string, params?: ListTasksParams) {
  return useQuery({
    queryKey: [...taskKeys.lists(orgId), params] as const,
    queryFn:  () => taskService.list(orgId, params).then((res) => res.data),
    enabled:  !!orgId,
    select:   (response) => {
      if (!response.success || !response.data?.tasks) {
        return { tasks: [] };
      }
      return { tasks: response.data.tasks };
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
      return response.data.task;
    },
  });
}

/* =========================
   useCreateTask
   POST /v1/organizations/:orgId/tasks
   Pass leadId to also invalidate the lead detail cache.
========================= */

export function useCreateTask(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({
      leadId,
      payload,
    }: {
      leadId:  string;
      payload: CreateTaskPayload;
    }) => {
      const res = await taskService.create(orgId, payload);

      if (!res.data.success) {
        const error: any = new Error(res.data.message ?? "Failed to create task");
        error.response = { status: 400, data: { success: false, message: res.data.message } };
        throw error;
      }

      return { data: res.data, leadId };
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
   Pass leadId to also invalidate the lead detail cache.
========================= */

export function useUpdateTask(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({
      taskId,
      leadId,
      payload,
    }: {
      taskId:  string;
      leadId:  string;
      payload: UpdateTaskPayload;
    }) => {
      const res = await taskService.update(orgId, taskId, payload);

      if (!res.data.success) {
        const error: any = new Error(res.data.message ?? "Failed to update task");
        error.response = { status: 400, data: { success: false, message: res.data.message } };
        throw error;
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
   No request body.
========================= */

export function useMarkTaskDone(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({
      taskId,
      leadId,
    }: {
      taskId: string;
      leadId: string;
    }) => {
      const res = await taskService.markDone(orgId, taskId);

      if (!res.data.success) {
        const error: any = new Error(res.data.message ?? "Failed to mark task as done");
        error.response = { status: 400, data: { success: false, message: res.data.message } };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists(orgId) });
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
   No request body.
========================= */

export function useReopenTask(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({
      taskId,
      leadId,
    }: {
      taskId: string;
      leadId: string;
    }) => {
      const res = await taskService.reopen(orgId, taskId);

      if (!res.data.success) {
        const error: any = new Error(res.data.message ?? "Failed to reopen task");
        error.response = { status: 400, data: { success: false, message: res.data.message } };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists(orgId) });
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
      leadId,
    }: {
      taskId: string;
      leadId: string;
    }) => {
      const res = await taskService.delete(orgId, taskId);

      if (!res.data.success) {
        const error: any = new Error(res.data.message ?? "Failed to delete task");
        error.response = { status: 400, data: { success: false, message: res.data.message } };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists(orgId) });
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