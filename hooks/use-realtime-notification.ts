import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useWebSocket } from "./use-websocket";
import { notificationKeys } from "./use-notification";
import { useOrgStore } from "@/stores/org-store";
import type { Notification } from "@/types";

// --- FIX: feature flag lives in env, not in commented-out code -------------
// Set NEXT_PUBLIC_WS_NOTIFICATIONS_ENABLED=true once the backend WS server
// is actually deployed and reachable. Until then this hook stays a no-op —
// no console spam, no reconnect attempts, no toasts.
const WS_NOTIFICATIONS_ENABLED = process.env.NEXT_PUBLIC_WS_NOTIFICATIONS_ENABLED !== "false";

interface RealtimeMessage {
  type: string;
  data: any;
}

export function useRealtimeNotifications() {
  const queryClient = useQueryClient();
  const orgId = useOrgStore((state) => state.activeOrg?.id ?? "");

  // --- FIX: memoized with useCallback ---------------------------------------
  // Doesn't strictly need to be stable anymore (use-websocket reads callbacks
  // via refs internally), but memoizing here avoids unnecessary downstream
  // re-renders and is the correct pattern when a callback is passed to a hook.
  const handleNotification = useCallback(
    (notification: Notification) => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all(orgId) });

      toast.info(notification.title, {
        description: notification.message,
        duration: 5000,
      });

      if (typeof window !== "undefined") {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContext) {
      const ctx = new AudioContext();
      const now = ctx.currentTime;
      
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(880, now);
      gain1.gain.setValueAtTime(0.12, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.15);
      
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(659.25, now + 0.08);
      gain2.gain.setValueAtTime(0.12, now + 0.08);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.08);
      osc2.stop(now + 0.4);
    }
  } catch {
    // Ignore audio errors entirely
  }
}
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("crm_new_notification", {
            detail: {
              notificationId: notification.id,
              userId: notification.userId,
              type: notification.type,
              title: notification.title,
              message: notification.message,
            },
          })
        );
      }
    },
    [queryClient, orgId]
  );

  const onMessage = useCallback(
    (message: RealtimeMessage) => {
      switch (message.type) {
        case "notification":
          handleNotification(message.data);
          break;

        case "lead_assigned":
        case "lead_transferred":
          handleNotification({
            ...message.data,
            title: message.data?.title ?? "Lead Assigned",
            message: message.data?.message ?? "A new lead has been assigned to you",
          });
          queryClient.invalidateQueries({ queryKey: ["leads", orgId] });
          break;

        case "lead_updated":
          toast.info("Lead Updated", {
            description: message.data?.message ?? "A lead has been updated",
          });
          queryClient.invalidateQueries({ queryKey: ["leads", orgId] });
          break;

        case "deal_updated":
        case "deal_stage_changed":
          handleNotification({
            ...message.data,
            title: message.data?.title ?? "Deal Updated",
            message: message.data?.message ?? "A deal has been updated",
          });
          queryClient.invalidateQueries({ queryKey: ["deals", orgId] });
          break;

        case "task_assigned":
          handleNotification({
            ...message.data,
            title: message.data?.title ?? "Task Assigned",
            message: message.data?.message ?? "A new task has been assigned to you",
          });
          queryClient.invalidateQueries({ queryKey: ["tasks", orgId] });
          break;

        case "reminder":
          toast.warning("Reminder", {
            description: message.data?.message,
            duration: 10000,
          });
          break;

        default:
          // Unknown message type from backend — ignore safely, never throw
          break;
      }
    },
    [handleNotification, queryClient, orgId]
  );

  const onConnect = useCallback(() => {
    console.log("🔌 WebSocket Connected: Real-time notifications enabled");
  }, []);

  const onError = useCallback(() => {
    console.error("WebSocket Connection Error");
  }, []);

  const { isConnected, connectionError } = useWebSocket({
    enabled: WS_NOTIFICATIONS_ENABLED,
    onMessage,
    onConnect,
    onError,
    autoReconnect: true,
    reconnectInterval: 3000,
    maxReconnectAttempts: 5,
  });

  return {
    isConnected,
    connectionError,
  };
}