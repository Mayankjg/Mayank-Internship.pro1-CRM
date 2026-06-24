// --- FIX: widened from a single literal to a proper union -------------------
// Previously `type` was locked to "lead_assigned" only, which couldn't
// represent lead_updated / deal_updated / task_assigned / reminder / etc.
// That forced a second, untyped `NotificationPayload` interface to be
// invented in use-realtime-notification.ts just to compile. One source of
// truth now — import this type everywhere instead.
export type NotificationType =
  | "notification"
  | "lead_assigned"
  | "lead_transferred"
  | "lead_updated"
  | "deal_updated"
  | "deal_stage_changed"
  | "task_assigned"
  | "reminder";

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}