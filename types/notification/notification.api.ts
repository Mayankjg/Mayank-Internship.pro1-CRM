import type { PaginationData } from "@/types/common";
import type { NotificationType } from "./notification.constants";

// Notification entity returned by the API.

export interface NotificationPayload {
  [key: string]: unknown;
  title?:           string;
  status?:          string;
  lead_id?:         string | null;
  deal_id?:         string | null;
  task_id?:         string;
  reminder_id?:     string;
  due_at?:          string;
  remind_at?:       string;
  priority?:        string;
  assigned_to?:     string;
  old_assigned_to?: string | null;
  lead_url?:        string;
  event_key?:       string;
}

export interface NotificationItem {
  id:              string;
  organization_id: string;
  user_id:         string;
  type:            NotificationType;
  title:           string;
  message:         string;
  payload:         NotificationPayload | null;
  event_key:       string;
  read_at:         string | null;
  created_at:      string;
}

// GET /v1/organizations/:orgId/notifications -> data

export interface ListNotificationsData {
  notifications: NotificationItem[];
  pagination:    PaginationData;
}

// PATCH /v1/organizations/:orgId/notifications/:notificationId/read -> data

export interface ReadNotificationData {
  notification: NotificationItem;
}

// PATCH /v1/organizations/:orgId/notifications/read-all -> data

export interface ReadAllNotificationsData {
  updated: number;
}
