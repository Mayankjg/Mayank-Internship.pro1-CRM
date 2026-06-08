import type { ReminderStatus } from "./reminder.constants";

/**
 * Shapes of the `data` field inside ApiResponse<T> for reminder endpoints.
 */

// ─── Reminder entity ──────────────────────────────────────────────────────────

export interface ReminderData {
  id:               string;
  organization_id:  string;
  lead_id:          string;
  lead_title:       string;
  title:            string;
  description:      string | null;
  remind_at:        string;
  status:           ReminderStatus;   // typed from constants
  assigned_to:      string | null;
  assigned_to_name: string | null;
  created_by:       string;
  created_by_name:  string;
  completed_at:     string | null;
  created_at:       string;
  updated_at:       string;
}

// ─── GET /v1/organizations/:orgId/reminders → data ───────────────────────────

export interface ListRemindersData {
  reminders: ReminderData[];
}

// ─── GET /v1/organizations/:orgId/reminders/:reminderId → data ───────────────

export interface GetReminderData {
  reminder: ReminderData;
}

// ─── PATCH /v1/organizations/:orgId/reminders/:reminderId → data ─────────────

export interface UpdateReminderData {
  reminder: ReminderData;
}

// ─── PATCH /v1/organizations/:orgId/reminders/:reminderId/done → data ────────

export interface MarkReminderDoneData {
  reminder: ReminderData;
}

// ─── PATCH /v1/organizations/:orgId/reminders/:reminderId/reopen → data ──────

export interface ReopenReminderData {
  reminder: ReminderData;
}

// ─── DELETE /v1/organizations/:orgId/reminders/:reminderId → data ─────────────

export type DeleteReminderData = Record<string, never>;