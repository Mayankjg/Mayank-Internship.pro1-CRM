import type { TaskStatus, TaskPriority } from "./task.constants";
// ─── Task entity ──────────────────────────────────────────────────────────────
// Single source of truth — used by both org-level task endpoints
// and embedded inside LeadDetailData via lead.api.ts

export interface TaskData {
  id:               string;
  organization_id:  string;
  lead_id:          string;
  lead_title:       string;
  title:            string;
  description:      string | null;
  due_at:           string | null;
  priority:         TaskPriority;
  status:           TaskStatus;
  assigned_to:      string | null;
  assigned_to_name: string | null;
  created_by:       string;
  created_by_name:  string;
  completed_at:     string | null;
  created_at:       string;
  updated_at:       string;
}

// ─── GET /v1/organizations/:orgId/tasks → data ────────────────────────────────

export interface ListTasksData {
  tasks: TaskData[];
}

// ─── GET /v1/organizations/:orgId/tasks/:taskId → data ───────────────────────

export interface GetTaskData {
  task: TaskData;
}

// ─── PATCH /v1/organizations/:orgId/tasks/:taskId → data ─────────────────────

export interface UpdateTaskData {
  task: TaskData;
}

// ─── PATCH /v1/organizations/:orgId/tasks/:taskId/done → data ────────────────

export interface MarkTaskDoneData {
  task: TaskData;
}

// ─── PATCH /v1/organizations/:orgId/tasks/:taskId/reopen → data ──────────────

export interface ReopenTaskData {
  task: TaskData;
}

// ─── DELETE /v1/organizations/:orgId/tasks/:taskId → data ────────────────────

export type DeleteTaskData = Record<string, never>;