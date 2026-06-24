import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { toast } from "sonner";
import { notificationService } from "@/services/notification-service";
import { getUserFriendlyError } from "@/lib/errors";

export const notificationKeys = {
  all: (orgId: string) => ["notifications", orgId] as const,
  lists: (orgId: string) => ["notifications", orgId, "list"] as const,
};

export function useNotifications(
  orgId: string,
  params?: { page?: number; limit?: number; unread_only?: boolean; type?: string }
) {
  const queryClient = useQueryClient();
  const queryKey = [...notificationKeys.lists(orgId), params] as const;

  // Cross-tab / same-tab real-time sync: any component that fires
  // `crm_new_notification`, or any other tab writing to localStorage,
  // triggers a refetch here.
  useEffect(() => {
    const handleLocalUpdate = () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all(orgId) });
    };

    window.addEventListener("crm_new_notification", handleLocalUpdate);
    window.addEventListener("storage", handleLocalUpdate);

    return () => {
      window.removeEventListener("crm_new_notification", handleLocalUpdate);
      window.removeEventListener("storage", handleLocalUpdate);
    };
  }, [orgId, queryClient]);

  return useQuery({
    queryKey,
    // NOTE: notificationService.getNotifications now throws on failure
    // (see notification-service.ts fix) instead of silently resolving with
    // { success: false }, so isError / error will populate correctly here.
    queryFn: () => notificationService.getNotifications(orgId, params).then((res) => res.data),
    enabled: !!orgId,
    staleTime: 5000, // short stale time for real-time responsiveness
    select: (data) => data?.notifications ?? [],
  });
}

export function useMarkNotificationRead(orgId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (notificationId: string) =>
      notificationService.markAsRead(orgId, notificationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all(orgId) });
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "markAsRead"));
    },
  });
}

export function useMarkAllNotificationsRead(orgId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => notificationService.markAllAsRead(orgId),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all(orgId) });
      toast.success(res.message ?? "All notifications marked as read.");
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "markAllAsRead"));
    },
  });
}