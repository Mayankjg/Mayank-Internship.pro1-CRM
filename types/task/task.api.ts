import type { PaginationData } from "@/types/common";
import type { TaskStatus, TaskPriority } from "./task.constants";

// ─── Task entity ──────────────────────────────────────────────────────────────

export interface TaskData {
  id:               string;
  organization_id:  string;
  lead_id:          string;
  lead_title:       string;
  contact_id:       string | null;    // added — present in API response
  contact_name:     string | null;    // added — present in API response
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

// ─── Tab counts ───────────────────────────────────────────────────────────────

export interface TaskTabCounts {
  all:      number;
  my_tasks: number;   // server uses snake_case
  overdue:  number;
  today:    number;
}

// ─── GET /v1/organizations/:orgId/tasks → data ────────────────────────────────

export interface ListTasksData {
  tasks:      TaskData[];
  pagination: PaginationData;
  tab_counts: TaskTabCounts;
}

// ─── GET /v1/organizations/:orgId/tasks/:taskId → data ───────────────────────

export interface GetTaskData {
  task: TaskData;
}

// ─── POST /v1/organizations/:orgId/tasks → data ──────────────────────────────

export interface CreateTaskData {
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