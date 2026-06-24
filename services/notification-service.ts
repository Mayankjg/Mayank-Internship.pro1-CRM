import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type {
  ListNotificationsData,
  ListNotificationsParams,
  ReadAllNotificationsData,
  ReadNotificationData,
} from "@/types";

export type ListNotificationsResponse = ApiResponse<ListNotificationsData>;
export type ReadNotificationResponse = ApiResponse<ReadNotificationData>;
export type ReadAllNotificationsResponse = ApiResponse<ReadAllNotificationsData>;

export const notificationService = {
  // GET /v1/organizations/:orgId/notifications
  list: (orgId: string, params?: ListNotificationsParams) =>
    api.get<ListNotificationsResponse>(API_ENDPOINTS.NOTIFICATIONS.LIST(orgId), { params }),

  // PATCH /v1/organizations/:orgId/notifications/:notificationId/read
  markRead: (orgId: string, notificationId: string) =>
    api.patch<ReadNotificationResponse>(
      API_ENDPOINTS.NOTIFICATIONS.READ(orgId, notificationId)
    ),

  // PATCH /v1/organizations/:orgId/notifications/read-all
  markAllRead: (orgId: string) =>
    api.patch<ReadAllNotificationsResponse>(API_ENDPOINTS.NOTIFICATIONS.READ_ALL(orgId)),
};
