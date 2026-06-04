/**
 * Shapes of the `data` field inside ApiResponse<T> for reminder endpoints.
 */

// ─── Reminder entity ──────────────────────────────────────────────────────────
// Same shape returned by both create and mark-done endpoints

export interface ReminderData {
  id:               string;
  organization_id:  string;
  lead_id:          string;
  lead_title:       string;
  title:            string;
  description:      string | null;
  remind_at:        string;
  status:           string;           // "pending" | "completed"
  assigned_to:      string | null;
  assigned_to_name: string | null;
  created_by:       string;
  created_by_name:  string;
  completed_at:     string | null;
  created_at:       string;
  updated_at:       string;
}

// ─── PATCH /v1/organizations/:orgId/reminders/:reminderId/done → data ────────

export interface MarkReminderDoneData {
  reminder: ReminderData;
}