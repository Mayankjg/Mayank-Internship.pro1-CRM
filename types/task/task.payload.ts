import type { TaskStatus, TaskPriority } from "./task.constants";
// ─── Query params for GET /tasks ──────────────────────────────────────────────

export interface ListTasksParams {
  page?:        number;
  limit?:       number;
  status?:      TaskStatus;
  priority?:    TaskPriority;   
  assigned_to?: string;       // UUID — filter by assignee
  lead_id?:     string;       // UUID — filter by lead
}

// ─── PATCH /v1/organizations/:orgId/tasks/:taskId ────────────────────────────

export interface UpdateTaskPayload {
  title?:       string;
  description?: string;
  due_at?:      string;       // ISO date string
  priority?:    TaskPriority;
  assigned_to?: string;       // UUID
}