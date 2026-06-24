import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  notificationService,
  type ListNotificationsResponse,
} from "@/services/notification-service";
import type { ListNotificationsParams } from "@/types";
import { getUserFriendlyError } from "@/lib/errors";

export type { ListNotificationsParams };

export const notificationKeys = {
  all:         (orgId: string) => ["notifications", orgId] as const,
  lists:       (orgId: string) => ["notifications", orgId, "list"] as const,
  unreadCount: (orgId: string) => ["notifications", orgId, "unread-count"] as const,
};

function getNotificationsFromResponse(response: ListNotificationsResponse) {
  if (!response.success || !response.data) {
    return { notifications: [], pagination: null, unreadCount: 0 };
  }

  const notifications = response.data.notifications ?? [];

  return {
    notifications,
    pagination: response.data.pagination ?? null,
    unreadCount: notifications.filter((notification) => !notification.read_at).length,
  };
}

export function useNotifications(orgId: string, params?: ListNotificationsParams) {
  return useQuery({
    queryKey: [...notificationKeys.lists(orgId), params] as const,
    queryFn: () => notificationService.list(orgId, params).then((res) => res.data),
    enabled: !!orgId,
    placeholderData: keepPreviousData,
    staleTime: 30 * 1000,
    select: getNotificationsFromResponse,
  });
}

// Returns the real server-side unread count via pagination.total.
// Uses unread_only + limit=1 so it fetches minimal data.
export function useUnreadNotificationCount(orgId: string) {
  return useQuery({
    queryKey: notificationKeys.unreadCount(orgId),
    queryFn: () =>
      notificationService
        .list(orgId, { unread_only: true, limit: 1, page: 1 })
        .then((res) => res.data),
    enabled: !!orgId,
    staleTime: 30 * 1000,
    select: (response) => {
      if (!response.success || !response.data) return 0;
      return response.data.pagination?.total ?? 0;
    },
  });
}

export function useMarkNotificationRead(orgId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (notificationId: string) =>
      notificationService.markRead(orgId, notificationId).then((res) => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all(orgId) });
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "markNotificationRead"));
    },
  });
}

export function useMarkAllNotificationsRead(orgId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => notificationService.markAllRead(orgId).then((res) => res.data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all(orgId) });
      toast.success(response.message ?? "Notifications marked as read.");
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "markAllNotificationsRead"));
    },
  });
}
