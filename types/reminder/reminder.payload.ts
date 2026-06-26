import type { ReminderStatus } from "./reminder.constants";

/**
 * Request payload types for Reminder endpoints.
 */

// ─── POST /v1/organizations/:orgId/reminders ─────────────────────────────────
// Also used for POST /v1/organizations/:orgId/leads/:leadId/reminders (BY_LEAD)

export interface CreateReminderPayload {
  lead_id?:     string;   // UUID - optional for standalone reminders
  title:        string;
  description?: string;
  remind_at:    string;   // ISO date string — required
  assigned_to?: string;   // UUID
}

// ─── PATCH /v1/organizations/:orgId/reminders/:reminderId ────────────────────
// Status is intentionally excluded — use REMINDERS.MARK_DONE / REMINDERS.REOPEN instead.

export interface UpdateReminderPayload {
  title?:       string;
  description?: string;
  remind_at?:   string;   // ISO date string
  assigned_to?: string;   // UUID
}

// ─── Query params for GET /reminders ─────────────────────────────────────────

export interface ListRemindersParams {
  page?:           number;
  limit?:          number;
  status?:         ReminderStatus;
  search?:         string;
  assigned_to?:    string;
  created_by?:     string;
  lead_id?:        string;
  deal_id?:        string;
  contact_id?:     string;
  remind_at_date?: string;
  remind_at_from?: string;
  remind_at_to?:   string;
}