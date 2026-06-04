/**
 * Shapes of the `data` field inside ApiResponse<T> for task endpoints.
 */

// ─── Task entity ──────────────────────────────────────────────────────────────

export interface TaskData {
  id:               string;
  organization_id:  string;
  lead_id:          string;
  lead_title:       string;
  title:            string;
  description:      string | null;
  due_at:           string | null;
  priority:         string;           // "high" | "medium" | "low"
  status:           string;           // "pending" | "completed"
  assigned_to:      string | null;
  assigned_to_name: string | null;
  created_by:       string;
  created_by_name:  string;
  completed_at:     string | null;
  created_at:       string;
  updated_at:       string;
}

// ─── PATCH /v1/organizations/:orgId/tasks/:taskId/done → data ────────────────

export interface MarkTaskDoneData {
  task: TaskData;
}