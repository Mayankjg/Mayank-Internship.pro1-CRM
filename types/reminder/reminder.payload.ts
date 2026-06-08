/**
 * Request payload types for Reminder endpoints.
 */

// ─── Query params for GET /reminders ─────────────────────────────────────────

export interface ListRemindersParams {
  page?:        number;
  limit?:       number;
  status?:      string;       // "pending" | "completed"
  assigned_to?: string;       // UUID
  lead_id?:     string;       // UUID
}

// ─── PATCH /v1/organizations/:orgId/reminders/:reminderId ────────────────────

export interface UpdateReminderPayload {
  title?:       string;
  description?: string;
  remind_at?:   string;       // ISO date string
  assigned_to?: string;       // UUID
}