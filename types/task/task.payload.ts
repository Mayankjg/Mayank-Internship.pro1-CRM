import type { TaskPriority } from "./task.constants";

// ─── POST /v1/organizations/:orgId/tasks ─────────────────────────────────────
// Also used for POST /v1/organizations/:orgId/leads/:leadId/tasks (BY_LEAD)

export interface CreateTaskPayload {
  lead_id:      string;   // UUID — required, links task to a lead
  title:        string;
  description?: string;
  due_at?:      string;   // ISO date string
  priority?:    TaskPriority;
  assigned_to?: string;   // UUID
}

// ─── PATCH /v1/organizations/:orgId/tasks/:taskId ────────────────────────────
// Status is intentionally excluded — use TASKS.MARK_DONE / TASKS.REOPEN instead.

export interface UpdateTaskPayload {
  title?:       string;
  description?: string;
  due_at?:      string;   // ISO date string
  priority?:    TaskPriority;
  assigned_to?: string;   // UUID
}

// ─── Query params for GET /tasks ─────────────────────────────────────────────

export interface ListTasksParams {
  page?:        number;
  limit?:       number;
  status?:      import("./task.constants").TaskStatus;
  priority?:    TaskPriority;
  assigned_to?: string;   // UUID — filter by assignee
  created_by?:  string;   // UUID — filter by creator
  lead_id?:     string;   // UUID — filter by lead
  search?:      string;
  due_date_from?: string;
  due_date_to?:   string;
  sort_by?:       "due_at" | "created_at" | "updated_at";
  sort_order?:    "asc" | "desc";
}
