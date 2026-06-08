import type { TaskStatus, TaskPriority } from "./task.constants";

// ─── Task entity ──────────────────────────────────────────────────────────────

export interface TaskData {
  id:               string;
  organization_id:  string;
  lead_id:          string;
  lead_title:       string;       // denormalized from Lead at write time — may drift if lead is renamed
  title:            string;
  description:      string | null;
  due_at:           string | null; // ISO date string
  priority:         TaskPriority;
  status:           TaskStatus;
  assigned_to:      string | null; // UUID
  assigned_to_name: string | null;
  created_by:       string;        // UUID
  created_by_name:  string;
  completed_at:     string | null; // ISO date string
  created_at:       string;        // ISO date string
  updated_at:       string;        // ISO date string
}

// ─── GET /v1/organizations/:orgId/tasks → data ────────────────────────────────

export interface ListTasksData {
  tasks:       TaskData[];
  total:       number;
  page:        number;
  limit:       number;
  total_pages: number;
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