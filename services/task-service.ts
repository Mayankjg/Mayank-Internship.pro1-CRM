import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type { MarkTaskDoneData } from "@/types";

// Typed response aliases
export type MarkTaskDoneResponse = ApiResponse<MarkTaskDoneData>;

export const taskService = {
  // PATCH /v1/organizations/:orgId/tasks/:taskId/done
  // No request body — marks task as completed
  markDone: (orgId: string, taskId: string) =>
    api.patch<MarkTaskDoneResponse>(
      API_ENDPOINTS.TASKS.MARK_DONE(orgId, taskId)
    ),
};