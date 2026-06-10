import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type {
  ListTasksParams,
  CreateTaskPayload,
  UpdateTaskPayload,
  ListTasksData,
  GetTaskData,
  CreateTaskData,
  UpdateTaskData,
  MarkTaskDoneData,
  ReopenTaskData,
  DeleteTaskData,
} from "@/types";

export type { ListTasksParams, CreateTaskPayload, UpdateTaskPayload };

// Typed response aliases
export type ListTasksResponse    = ApiResponse<ListTasksData>;
export type GetTaskResponse      = ApiResponse<GetTaskData>;
export type CreateTaskResponse   = ApiResponse<CreateTaskData>;
export type UpdateTaskResponse   = ApiResponse<UpdateTaskData>;
export type MarkTaskDoneResponse = ApiResponse<MarkTaskDoneData>;
export type ReopenTaskResponse   = ApiResponse<ReopenTaskData>;
export type DeleteTaskResponse   = ApiResponse<DeleteTaskData>;

export const taskService = {
  // GET /v1/organizations/:orgId/tasks
  // res.data → { success, data: { tasks[], total, page, limit, total_pages } }
  list: (orgId: string, params?: ListTasksParams) =>
    api.get<ListTasksResponse>(API_ENDPOINTS.TASKS.LIST(orgId), { params }),

  // GET /v1/organizations/:orgId/leads/:leadId/tasks
  // res.data → { success, data: { tasks[], total, page, limit, total_pages } }
  listByLead: (orgId: string, leadId: string, params?: ListTasksParams) =>
    api.get<ListTasksResponse>(API_ENDPOINTS.TASKS.BY_LEAD(orgId, leadId), { params }),

  // GET /v1/organizations/:orgId/tasks/:taskId
  // res.data → { success, data: { task } }
  getById: (orgId: string, taskId: string) =>
    api.get<GetTaskResponse>(API_ENDPOINTS.TASKS.BY_ID(orgId, taskId)),

  // POST /v1/organizations/:orgId/tasks
  // res.data → { success, message, data: { task } }
  create: (orgId: string, payload: CreateTaskPayload) =>
    api.post<CreateTaskResponse>(API_ENDPOINTS.TASKS.CREATE(orgId), payload),

  // POST /v1/organizations/:orgId/leads/:leadId/tasks
  // res.data → { success, message, data: { task } }
  createForLead: (orgId: string, leadId: string, payload: Omit<CreateTaskPayload, 'lead_id'>) =>
    api.post<CreateTaskResponse>(API_ENDPOINTS.TASKS.BY_LEAD(orgId, leadId), payload),

  // PATCH /v1/organizations/:orgId/tasks/:taskId
  // res.data → { success, message, data: { task } }
  // Note: status changes go through markDone / reopen — not this method
  update: (orgId: string, taskId: string, payload: UpdateTaskPayload) =>
    api.patch<UpdateTaskResponse>(API_ENDPOINTS.TASKS.UPDATE(orgId, taskId), payload),

  // PATCH /v1/organizations/:orgId/tasks/:taskId/done
  // No request body — marks task as completed
  markDone: (orgId: string, taskId: string) =>
    api.patch<MarkTaskDoneResponse>(API_ENDPOINTS.TASKS.MARK_DONE(orgId, taskId)),

  // PATCH /v1/organizations/:orgId/tasks/:taskId/reopen
  // No request body — reopens a completed task
  reopen: (orgId: string, taskId: string) =>
    api.patch<ReopenTaskResponse>(API_ENDPOINTS.TASKS.REOPEN(orgId, taskId)),

  // DELETE /v1/organizations/:orgId/tasks/:taskId
  delete: (orgId: string, taskId: string) =>
    api.delete<DeleteTaskResponse>(API_ENDPOINTS.TASKS.DELETE(orgId, taskId)),
};