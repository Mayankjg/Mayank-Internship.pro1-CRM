import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import { useAuthStore } from "@/stores/auth-store";
import type { ApiResponse } from "@/types/api";
import type { Notification } from "@/types";

const LOCAL_STORAGE_KEY = "crm_dummy_notifications";
const READ_IDS_KEY = "crm_read_notification_ids";
const MAX_NOTIFICATIONS = 100; // Limit to prevent localStorage overflow
const NOTIFICATION_LOCK_KEY = "crm_notification_lock"; // Lock to prevent race conditions

// Global in-memory tracker to prevent duplicates across rapid calls
const recentNotificationTracker = new Map<string, number>();

// Helper to get read notification IDs from localStorage
function getReadNotificationIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(READ_IDS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

// Helper to mark a notification ID as read locally
function addReadNotificationId(id: string) {
  if (typeof window === "undefined") return;
  try {
    const ids = getReadNotificationIds();
    if (!ids.includes(id)) {
      ids.push(id);
      localStorage.setItem(READ_IDS_KEY, JSON.stringify(ids));
    }
  } catch (e) {
    console.error("Failed to save read status to localStorage", e);
  }
}

// Helper to get local dummy notifications from localStorage
function getLocalNotifications(): Notification[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Failed to read dummy notifications from localStorage", e);
    return [];
  }
}

// Helper to save dummy notifications to localStorage
function saveLocalNotifications(notifications: Notification[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(notifications));
  } catch (e) {
    console.error("Failed to save dummy notifications to localStorage", e);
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
    let apiNotifications: Notification[] = [];
    
    // 1. Attempt to fetch real notifications from the backend API (if available)
    try {
      const response = await api.get<ListNotificationsResponse>(
        API_ENDPOINTS.NOTIFICATIONS.LIST(orgId),
        { params }
      );
      if (response.data?.success && response.data?.data?.notifications) {
        apiNotifications = response.data.data.notifications;
      }
    } catch (error) {
      // Backend GET API is not fully ready/deployed or returns 404/500:
      // Silently fall back to using localStorage data only
      console.warn("Backend notification listing API failed or unavailable. Falling back to local data.", error);
    }

    // 2. Fetch and filter local dummy notifications
    const currentUser = useAuthStore.getState().user;
    let localNotifications = getLocalNotifications();

    // Filter by assignee user ID
    if (currentUser?.id) {
      localNotifications = localNotifications.filter(
        (n) => n.userId === currentUser.id
      );
    } else {
      // If no user is logged in, return empty
      return {
        success: true,
        message: "Loaded notifications",
        data: { notifications: [] }
      };
    }

    // Load tracked read IDs to apply local overrides
    const readIds = getReadNotificationIds();

    // Filter by unread_only (considering local read status overrides)
    if (params?.unread_only) {
      localNotifications = localNotifications.filter(
        (n) => !n.isRead && !readIds.includes(n.id)
      );
    }

    // Filter by type
    if (params?.type) {
      localNotifications = localNotifications.filter((n) => n.type === params.type);
    }

    // 3. Merge API and local notifications, resolving duplicates by ID
    const mergedMap = new Map<string, Notification>();
    
    // Add local notifications (applying read override)
    localNotifications.forEach((n) => {
      const mapped = { ...n };
      if (readIds.includes(mapped.id)) {
        mapped.isRead = true;
      }
      mergedMap.set(mapped.id, mapped);
    });

    // Add API notifications (applying read override and mapping snake_case -> camelCase)
    // ✅ FIX: IGNORE backend notifications for lead_assigned to prevent duplicates
    // Only use dummy frontend notifications for now
    apiNotifications.forEach((n) => {
      // Skip backend lead_assigned notifications (we create them on frontend)
      if (n.type === "lead_assigned") {
        // Silently ignore backend lead_assigned to prevent duplicates
        return; // Skip this notification
      }
      
      const mapped: Notification = {
        id: n.id,
        userId: n.userId || (n as any).user_id || "",
        type: n.type,
        title: n.title,
        message: n.message,
        isRead: n.isRead !== undefined ? n.isRead : ((n as any).is_read ?? false),
        createdAt: n.createdAt || (n as any).created_at || new Date().toISOString(),
      };
      if (readIds.includes(mapped.id)) {
        mapped.isRead = true;
      }
      mergedMap.set(mapped.id, mapped);
    });

    // Filter by unread_only again on merged map if parameter is set
    let mergedNotifications = Array.from(mergedMap.values());
    if (params?.unread_only) {
      mergedNotifications = mergedNotifications.filter((n) => !n.isRead);
    }

    // 4. Sort ALL merged notifications: unread first, then newest first
    mergedNotifications.sort((a, b) => {
      // Unread (isRead === false) first
      if (a.isRead !== b.isRead) {
        return a.isRead ? 1 : -1;
      }
      // Newest first
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return {
      success: true,
      message: "Fetched notifications successfully",
      data: {
        notifications: mergedNotifications,
      },
    };
  },

  // Create local dummy notification on the frontend
  createDummyNotification: (userId: string, leadTitle?: string): Notification => {
    // ✅ ULTIMATE FIX: Multi-layer duplicate prevention
    
    // Layer 1: In-memory tracker (prevents rapid duplicate calls)
    const trackerKey = `${userId}_${leadTitle || "untitled"}`;
    const lastCreated = recentNotificationTracker.get(trackerKey);
    
    if (lastCreated && Date.now() - lastCreated < 3000) {
      console.warn("🚫 BLOCKED by in-memory tracker:", { userId, leadTitle, timeSince: Date.now() - lastCreated });
      // Return existing notification from storage
      const current = getLocalNotifications();
      const existing = current.find(n => 
        n.userId === userId && 
        n.type === "lead_assigned" &&
        Date.now() - new Date(n.createdAt).getTime() < 3000
      );
      if (existing) return existing;
    }
    
    // Layer 2: localStorage check (prevents duplicates across tabs/reloads)
    const current = getLocalNotifications();
    
    // Professional message format
    const message = leadTitle 
      ? `New lead "${leadTitle}" has been assigned to you` 
      : "A new lead has been assigned to you";
    
    // Check for ANY recent lead_assigned notification to this user
    const recentAssignment = current.find(n => {
      if (n.userId !== userId) return false;
      if (n.type !== "lead_assigned") return false;
      
      const timeDiff = Date.now() - new Date(n.createdAt).getTime();
      if (timeDiff >= 3000) return false; // Only check within 3 seconds
      
      // Block if same message OR any assignment within 3 seconds
      return n.message === message || timeDiff < 3000;
    });

    if (recentAssignment) {
      console.warn("🚫 BLOCKED by localStorage check:", { 
        userId, 
        leadTitle,
        reason: recentAssignment.message === message 
          ? "Same message within 3s" 
          : "Recent assignment within 3s"
      });
      return recentAssignment;
    }

    // ✅ All checks passed - CREATE notification
    const dummy: Notification = {
      id: `notification_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      userId: userId,
      type: "lead_assigned",
      title: "Lead Assigned",
      message: message,
      isRead: false,
      createdAt: new Date().toISOString(),
    };

    // Update in-memory tracker
    recentNotificationTracker.set(trackerKey, Date.now());
    
    // Clean up old tracker entries (older than 5 seconds)
    for (const [key, timestamp] of recentNotificationTracker.entries()) {
      if (Date.now() - timestamp > 5000) {
        recentNotificationTracker.delete(key);
      }
    }

    // Add to localStorage with limit
    current.unshift(dummy);
    const limitedNotifications = current.slice(0, MAX_NOTIFICATIONS);
    saveLocalNotifications(limitedNotifications);

    // Dispatch event
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("crm_new_notification", {
        detail: { notificationId: dummy.id, userId: dummy.userId }
      }));
    }

    console.log("✅ NOTIFICATION CREATED:", { userId, leadTitle, id: dummy.id, message });
    console.trace("📍 Called from:"); // Shows call stack
    return dummy;
  },

  // PATCH /organizations/:orgId/notifications/:notificationId/read
  markAsRead: async (orgId: string, notificationId: string): Promise<ApiResponse<null>> => {
    // 1. Add ID to local read-tracker list
    addReadNotificationId(notificationId);

    // 2. Update the local dummy notification if it exists in localStorage
    const local = getLocalNotifications();
    const target = local.find((n) => n.id === notificationId);
    
    if (target) {
      target.isRead = true;
      saveLocalNotifications(local);
    }

    // 3. Trigger the backend API call to read the notification
    try {
      await api.patch(API_ENDPOINTS.NOTIFICATIONS.READ(orgId, notificationId));
    } catch (error) {
      // Backend API not available yet. Silently ignore - local update already successful.
      // console.warn("Backend notification mark-read API failed. Local update was successful.", error);
    }

    return {
      success: true,
      message: "Marked notification as read",
      data: null,
    };
  },

  // PATCH /organizations/:orgId/notifications/read-all
  markAllAsRead: async (orgId: string): Promise<ApiResponse<null>> => {
    const currentUser = useAuthStore.getState().user;
    
    // 1. Update local dummy notifications for current user
    if (currentUser?.id) {
      const local = getLocalNotifications();
      local.forEach((n) => {
        if (n.userId === currentUser.id) {
          n.isRead = true;
          addReadNotificationId(n.id);
        }
      });
      saveLocalNotifications(local);
    }

    // 2. Fetch the current unread list and track them locally as read to override backend response
    try {
      const activeNotifications = await notificationService.getNotifications(orgId);
      if (activeNotifications.data?.notifications) {
        activeNotifications.data.notifications.forEach((n) => {
          addReadNotificationId(n.id);
        });
      }
    } catch (e) {
      console.warn("Could not pre-load notification IDs for bulk mark-read", e);
    }

    // 3. Trigger the backend API call to read all notifications
    try {
      await api.patch(API_ENDPOINTS.NOTIFICATIONS.READ_ALL(orgId));
    } catch (error) {
      // Backend API is not fully deployed yet. Catch and proceed.
      console.warn("Backend notification read-all API failed. Local update was successful.", error);
    }

    return {
      success: true,
      message: "Marked all notifications as read",
      data: null,
    };
  },
};