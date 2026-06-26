import type { ReminderStatus } from "./reminder.constants";
import type { PaginationData } from "../common";

/**
 * Shapes of the `data` field inside ApiResponse<T> for reminder endpoints.
 */

// ─── Reminder entity ──────────────────────────────────────────────────────────

export interface ReminderData {
  id:               string;
  organization_id:  string;
  lead_id:          string | null;
  lead_title:       string | null;
  deal_id:          string | null;
  deal_title:       string | null;
  contact_id:       string | null;
  contact_name:     string | null;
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
  reminders:  ReminderData[];
  pagination: PaginationData;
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