import type { TaskPriority, TaskStatus } from "./task.constants";

// ─── POST /v1/organizations/:orgId/tasks ─────────────────────────────────────
// Also used for standalone create — lead_id required

export interface CreateTaskPayload {
  lead_id:      string;       // UUID — required, links task to a lead
  title:        string;
  description?: string;
  due_at?:      string;       // ISO date string
  priority?:    TaskPriority;
  assigned_to?: string;       // UUID
}

// ─── PATCH /v1/organizations/:orgId/tasks/:taskId ────────────────────────────
// Status excluded — use TASKS.MARK_DONE / TASKS.REOPEN instead
// lead_id included — confirmed in actual PATCH request body

export interface UpdateTaskPayload {
  lead_id?:     string;       // UUID — confirmed in actual API request
  title?:       string;
  description?: string;
  due_at?:      string;
  priority?:    TaskPriority;
  assigned_to?: string;
}

// ─── Query params for GET /tasks ─────────────────────────────────────────────

export interface ListTasksParams {
  page?:          number;
  limit?:         number;
  tab?:           string;       // "all" | "my_tasks" | "overdue" | "today"
  status?:        TaskStatus;
  priority?:      TaskPriority;
  assigned_to?:   string;
  created_by?:    string;
  lead_id?:       string;
  search?:        string;
  due_date_from?: string;
  due_date_to?:   string;
}
