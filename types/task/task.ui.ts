import type { TaskData } from "./task.api";
import type { TaskStatus, TaskPriority } from "./task.constants";

// ─── UI task ──────────────────────────────────────────────────────────────────
// Mirrors TaskData exactly — no numeric flags to normalise

export interface UITask {
  id:               string;
  organization_id:  string;
  lead_id:          string;
  lead_title:       string;
  contact_id:       string | null;
  contact_name:     string | null;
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

/** Map TaskData → UITask */
export function toUITask(task: TaskData): UITask {
  return {
    id:               task.id,
    organization_id:  task.organization_id,
    lead_id:          task.lead_id,
    lead_title:       task.lead_title,
    contact_id:       task.contact_id,
    contact_name:     task.contact_name,
    title:            task.title,
    description:      task.description,
    due_at:           task.due_at,
    priority:         task.priority,
    status:           task.status,
    assigned_to:      task.assigned_to,
    assigned_to_name: task.assigned_to_name,
    created_by:       task.created_by,
    created_by_name:  task.created_by_name,
    completed_at:     task.completed_at,
    created_at:       task.created_at,
    updated_at:       task.updated_at,
  };
}