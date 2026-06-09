import type { ReminderStatus } from "./reminder.constants";

/**
 * Shapes of the `data` field inside ApiResponse<T> for reminder endpoints.
 */

// ─── Reminder entity ──────────────────────────────────────────────────────────

export interface ReminderData {
  id:               string;
  organization_id:  string;
  lead_id:          string;
  lead_title:       string;       // denormalized from Lead at write time — may drift if lead is renamed
  title:            string;
  description:      string | null;
  remind_at:        string;       // ISO date string
  status:           ReminderStatus;
  assigned_to:      string | null; // UUID
  assigned_to_name: string | null;
  created_by:       string;        // UUID
  created_by_name:  string;
  completed_at:     string | null; // ISO date string
  created_at:       string;        // ISO date string
  updated_at:       string;        // ISO date string
}

// ─── GET /v1/organizations/:orgId/reminders → data ───────────────────────────

export interface ListRemindersData {
  reminders:   ReminderData[];
  total:       number;
  page:        number;
  limit:       number;
  total_pages: number;
}

// ─── GET /v1/organizations/:orgId/reminders/:reminderId → data ───────────────

export interface GetReminderData {
  reminder: ReminderData;
}

// ─── POST /v1/organizations/:orgId/reminders → data ──────────────────────────

export interface CreateReminderData {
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