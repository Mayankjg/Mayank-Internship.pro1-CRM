import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type { Notification } from "@/types";

const READ_IDS_PREFIX = "crm_read_notification_ids";

// --- FIX: scoped per org -----------------------------------------------------
// Previously this was one global key shared across every org/user on the
// same browser. Switching orgs (or a shared machine) could mark notifications
// as "read" that the current user never actually opened.
function getReadIdsKey(orgId: string): string {
  return `${READ_IDS_PREFIX}:${orgId}`;
}

function getReadNotificationIds(orgId: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(getReadIdsKey(orgId));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function addReadNotificationId(orgId: string, id: string) {
  if (typeof window === "undefined") return;
  try {
    const ids = getReadNotificationIds(orgId);
    if (!ids.includes(id)) {
      ids.push(id);
      localStorage.setItem(getReadIdsKey(orgId), JSON.stringify(ids));
    }
  } catch (e) {
    console.error("Failed to save read status to localStorage", e);
  }
}

export type ListNotificationsResponse = ApiResponse<{
  notifications: Notification[];
}>;

export const notificationService = {
  // GET /organizations/:orgId/notifications
  getNotifications: async (
    orgId: string,
    params?: { page?: number; limit?: number; unread_only?: boolean; type?: string }
  ): Promise<ListNotificationsResponse> => {
    // --- FIX: no more try/catch-and-swallow ---------------------------------
    // Let a failed request actually fail. React Query (via useQuery) already
    // knows how to surface a thrown error as a query error state — silently
    // returning { success: false, data: { notifications: [] } } just hid
    // backend failures behind an empty list with no indication anything
    // went wrong.
    const response = await api.get<ListNotificationsResponse>(
      API_ENDPOINTS.NOTIFICATIONS.LIST(orgId),
      { params }
    );

    const rawNotifications = response.data?.data?.notifications ?? [];
    const readIds = getReadNotificationIds(orgId);

    const notifications: Notification[] = rawNotifications.map((n) => ({
      id: n.id,
      userId: n.userId || (n as any).user_id || "",
      type: n.type,
      title: n.title,
      message: n.message,
      isRead: readIds.includes(n.id)
        ? true
        : n.isRead !== undefined
          ? n.isRead
          : ((n as any).is_read ?? false),
      createdAt: n.createdAt || (n as any).created_at || new Date().toISOString(),
    }));

    let filteredNotifications = notifications;
    if (params?.unread_only) {
      filteredNotifications = notifications.filter((n) => !n.isRead);
    }

    // Sort: unread first, then newest first
    filteredNotifications.sort((a, b) => {
      if (a.isRead !== b.isRead) return a.isRead ? 1 : -1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return {
      success: true,
      message: "Fetched notifications successfully",
      data: { notifications: filteredNotifications },
    };
  },

  // PATCH /organizations/:orgId/notifications/:notificationId/read
  markAsRead: async (orgId: string, notificationId: string): Promise<ApiResponse<null>> => {
    // --- FIX: backend call first, local override only on confirmed success --
    // Previously the local "read" flag was written BEFORE the API call, so
    // a failed request still left the UI showing the notification as read
    // with no way to know the backend was never updated.
    await api.patch(API_ENDPOINTS.NOTIFICATIONS.READ(orgId, notificationId));
    addReadNotificationId(orgId, notificationId);

    return {
      success: true,
      message: "Marked notification as read",
      data: null,
    };
  },

  // PATCH /organizations/:orgId/notifications/read-all
  markAllAsRead: async (orgId: string): Promise<ApiResponse<null>> => {
    await api.patch(API_ENDPOINTS.NOTIFICATIONS.READ_ALL(orgId));

    // Only persist local overrides after the backend call has succeeded
    const current = await notificationService.getNotifications(orgId);
    current.data?.notifications.forEach((n) => addReadNotificationId(orgId, n.id));

    return {
      success: true,
      message: "Marked all notifications as read",
      data: null,
    };
  },
};