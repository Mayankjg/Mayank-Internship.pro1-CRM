"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getCurrentToken } from "@/lib/core/api";
import { useAuthStore } from "@/stores/auth-store";
import { useOrgStore } from "@/stores/org-store";
import { notificationKeys } from "@/hooks/use-notification";
import type { NotificationItem } from "@/types";

type SocketStatus = "idle" | "connecting" | "connected" | "disconnected";
type SocketListener = (data: unknown, message: SocketMessage) => void;

interface SocketMessage {
  event?: string;
  type?: string;
  data?: unknown;
  payload?: unknown;
  notification?: unknown;
  [key: string]: unknown;
}

interface WebSocketContextValue {
  status: SocketStatus;
  isConnected: boolean;
  subscribe: (event: string, listener: SocketListener) => () => void;
  send: (event: string, data?: unknown) => boolean;
}

const WebSocketContext = createContext<WebSocketContextValue | null>(null);

const MAX_RECONNECT_DELAY_MS = 30_000;
const HEARTBEAT_INTERVAL_MS = 30_000;
const HEARTBEAT_TIMEOUT_MS = 10_000;
// Confirmed from backend via Postman — the server emits this event
// for every in-app notification delivered to a user.
const NOTIFICATION_EVENTS = new Set([
  "notification.created",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getEventName(message: SocketMessage): string | null {
  if (typeof message.event === "string") return message.event;
  if (typeof message.type === "string" && message.type !== "ping" && message.type !== "pong") {
    return message.type;
  }
  return null;
}

function getEventData(message: SocketMessage): unknown {
  if (message.data !== undefined) return message.data;
  if (message.payload !== undefined) return message.payload;
  if (message.notification !== undefined) return message.notification;
  return message;
}

function isNotificationItem(value: unknown): value is NotificationItem {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.message === "string" &&
    typeof value.created_at === "string"
  );
}

function extractNotification(data: unknown): NotificationItem | null {
  if (isNotificationItem(data)) return data;

  if (isRecord(data)) {
    if (isNotificationItem(data.notification)) return data.notification;
    if (isNotificationItem(data.data)) return data.data;
  }

  return null;
}

function getAudioContextConstructor() {
  if (typeof window === "undefined") return null;

  return window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext ||
    null;
}

function unlockNotificationSound() {
  try {
    const AudioContextCtor = getAudioContextConstructor();
    if (!AudioContextCtor) return;

    const audioContext = new AudioContextCtor();
    void audioContext.resume().finally(() => audioContext.close());
  } catch {
    // Ignore browser audio policy failures.
  }
}

function requestBrowserNotificationPermission() {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission !== "default") return;

  void Notification.requestPermission();
}

// Generates a colored circular SVG icon as a data URL.
// Used as the browser notification icon — no external image files required.
function makeNotificationIcon(symbol: string, bg: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64">
    <circle cx="32" cy="32" r="32" fill="${bg}"/>
    <text x="32" y="44" font-size="28" font-weight="700" text-anchor="middle"
      fill="white" font-family="-apple-system,BlinkMacSystemFont,Arial,sans-serif">${symbol}</text>
  </svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg);
}

const NOTIFICATION_ICONS: Record<string, string> = {
  lead_assigned:    makeNotificationIcon("L", "#3B82F6"),   // blue
  task_created:     makeNotificationIcon("✓", "#10B981"),   // green
  task_due:         makeNotificationIcon("!", "#EF4444"),   // red
  reminder_created: makeNotificationIcon("R", "#8B5CF6"),   // purple
  reminder_due:     makeNotificationIcon("⏰", "#F59E0B"),  // amber
};

// Maps notification type → the right Sonner toast variant + emoji prefix.
// This gives each event a distinct colour in the in-app toast:
//   lead_assigned    → blue  (info)
//   task_created     → green (success)
//   task_due         → red   (error)
//   reminder_due     → amber (warning)
//   reminder_created → default
const TOAST_CONFIG: Record<
  string,
  { variant: "info" | "success" | "error" | "warning" | "default"; emoji: string }
> = {
  lead_assigned:    { variant: "info",    emoji: "👤" },
  task_created:     { variant: "success", emoji: "✅" },
  task_due:         { variant: "error",   emoji: "⏰" },
  reminder_created: { variant: "default", emoji: "🔔" },
  reminder_due:     { variant: "warning", emoji: "⏰" },
};

function showNotificationToast(notification: NotificationItem) {
  const config = TOAST_CONFIG[notification.type] ?? { variant: "default", emoji: "🔔" };
  const title  = `${config.emoji} ${notification.title}`;
  const opts   = { description: notification.message, duration: 5000 } as const;

  if (config.variant === "info")    return toast.info(title, opts);
  if (config.variant === "success") return toast.success(title, opts);
  if (config.variant === "error")   return toast.error(title, opts);
  if (config.variant === "warning") return toast.warning(title, opts);
  return toast(title, opts);
}

function showBrowserNotification(notification: NotificationItem) {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission !== "granted") return;
  if (document.visibilityState === "visible" && document.hasFocus()) return;

  const icon = NOTIFICATION_ICONS[notification.type] ?? makeNotificationIcon("🔔", "#6B7280");

  const options: NotificationOptions & { renotify?: boolean } = {
    body: notification.message,
    icon,
    // Group same-type notifications so they don't stack infinitely
    tag: `crm-${notification.type}`,
    // Bring existing notification to foreground instead of creating a new one
    // if the same tag already exists and it's the same content
    renotify: true,
  };

  new Notification(notification.title, options);
}
// ── Chime: pleasant 3-note ascending arpeggio (D5 → F#5 → A5) ──────────────
// Used for normal notifications: lead assigned, task created, reminder set.
function playChimeSound(ctx: AudioContext) {
  const notes = [587.33, 739.99, 880]; // D5, F#5, A5
  notes.forEach((freq, i) => {
    const t = ctx.currentTime + i * 0.13;
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.14, t + 0.012);   // soft attack
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28); // natural decay
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.28);
  });
}

// ── Urgent pulse: two sharp descending pulses ─────────────────────────────────
// Used for time-sensitive events: task due, reminder due.
function playUrgentSound(ctx: AudioContext) {
  [0, 0.22].forEach((delay) => {
    const t   = ctx.currentTime + delay;
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1046.5, t);               // C6 — attention-grabbing
    osc.frequency.exponentialRampToValueAtTime(740, t + 0.16); // falling pitch
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.18, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.16);
  });
}

function playNotificationSound(type = "default") {
  if (typeof window === "undefined") return;

  try {
    const AudioContextCtor = getAudioContextConstructor();
    if (!AudioContextCtor) return;

    const ctx      = new AudioContextCtor();
    const isUrgent = type === "task_due" || type === "reminder_due";

    if (isUrgent) {
      playUrgentSound(ctx);
    } else {
      playChimeSound(ctx);
    }
  } catch {
    // Browsers may block audio until the user interacts with the page.
  }
}

function buildSocketUrl(token: string, orgId: string, userId: string) {
  const fallbackUrl = process.env.NEXT_PUBLIC_API_BASE
    ? `${process.env.NEXT_PUBLIC_API_BASE.replace(/^http/, "ws")}/ws`
    : undefined;
  const url = new URL(process.env.NEXT_PUBLIC_WS_URL || fallbackUrl || "ws://localhost:5000/ws");

  url.searchParams.set("token", token);
  url.searchParams.set("orgId", orgId);
  url.searchParams.set("userId", userId);

  return url.toString();
}

export function WebSocketProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const authStatus = useAuthStore((state) => state.authStatus);
  const user = useAuthStore((state) => state.user);
  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId = activeOrg?.id ?? "";
  const userId = user?.id ?? "";

  const [status, setStatus] = useState<SocketStatus>("idle");
  const socketRef = useRef<WebSocket | null>(null);
  const listenersRef = useRef<Map<string, Set<SocketListener>>>(new Map());
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const heartbeatTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const heartbeatTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reconnectDelayRef = useRef(1_000);
  const shouldReconnectRef = useRef(false);
  const connectRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const handleFirstInteraction = () => unlockNotificationSound();

    window.addEventListener("pointerdown", handleFirstInteraction, { once: true });
    window.addEventListener("keydown", handleFirstInteraction, { once: true });

    return () => {
      window.removeEventListener("pointerdown", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
    };
  }, []);


  const clearTimers = useCallback(() => {
    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }

    if (heartbeatTimerRef.current) {
      clearInterval(heartbeatTimerRef.current);
      heartbeatTimerRef.current = null;
    }

    if (heartbeatTimeoutRef.current) {
      clearTimeout(heartbeatTimeoutRef.current);
      heartbeatTimeoutRef.current = null;
    }
  }, []);

  const sendRaw = useCallback((message: Record<string, unknown>) => {
    const socket = socketRef.current;
    if (!socket || socket.readyState !== WebSocket.OPEN) return false;

    socket.send(JSON.stringify(message));
    return true;
  }, []);

  const startHeartbeat = useCallback(() => {
    if (heartbeatTimerRef.current) clearInterval(heartbeatTimerRef.current);

    heartbeatTimerRef.current = setInterval(() => {
      if (!sendRaw({ type: "ping" })) return;

      if (heartbeatTimeoutRef.current) clearTimeout(heartbeatTimeoutRef.current);
      heartbeatTimeoutRef.current = setTimeout(() => {
        socketRef.current?.close(4000, "Heartbeat timeout");
      }, HEARTBEAT_TIMEOUT_MS);
    }, HEARTBEAT_INTERVAL_MS);
  }, [sendRaw]);

  const triggerEvent = useCallback((event: string, data: unknown, message: SocketMessage) => {
    listenersRef.current.get(event)?.forEach((listener) => {
      try {
        listener(data, message);
      } catch (error) {
        console.error(`[WebSocket] Listener failed for ${event}`, error);
      }
    });
  }, []);

  const handleMessage = useCallback((rawMessage: MessageEvent<string>) => {
    let message: SocketMessage;

    try {
      message = JSON.parse(rawMessage.data) as SocketMessage;
    } catch {
      console.warn("[WebSocket] Ignored non-JSON message", rawMessage.data);
      return;
    }

    if (message.type === "pong" || message.event === "pong") {
      if (heartbeatTimeoutRef.current) {
        clearTimeout(heartbeatTimeoutRef.current);
        heartbeatTimeoutRef.current = null;
      }
      return;
    }

    const event = getEventName(message);
    const data = getEventData(message);
    if (!event) return;

    triggerEvent(event, data, message);

    if (NOTIFICATION_EVENTS.has(event)) {
      const notification = extractNotification(data);
      queryClient.invalidateQueries({ queryKey: notificationKeys.all(orgId) });

      if (notification) {
        playNotificationSound(notification.type);
        showBrowserNotification(notification);
        showNotificationToast(notification);
      }
    }

    // Backend uses dot-notation: "lead.assigned", "deal.updated", "task.created" etc.
    // Extract the resource prefix before the first dot or colon.
    const resourceMatch = event.match(/^(lead|deal|task|reminder)[.:]/); 
    if (resourceMatch) {
      queryClient.invalidateQueries({ queryKey: [resourceMatch[1] + "s", orgId] });
    } else if (!NOTIFICATION_EVENTS.has(event) && event !== "connected") {
      console.warn("[WebSocket] Unhandled event — no cache action taken:", event);
    }
  }, [orgId, queryClient, triggerEvent]);

  const disconnect = useCallback((nextStatus: SocketStatus = "disconnected") => {
    shouldReconnectRef.current = false;
    clearTimers();

    const socket = socketRef.current;
    if (socket) {
      socket.onopen = null;
      socket.onmessage = null;
      socket.onerror = null;
      socket.onclose = null;
      socket.close(1000, "Client disconnect");
      socketRef.current = null;
    }

    setStatus(nextStatus);
  }, [clearTimers]);

  const scheduleReconnect = useCallback((connect: () => void) => {
    if (!shouldReconnectRef.current || reconnectTimerRef.current) return;

    const jitter = Math.floor(Math.random() * 500);
    const delay = Math.min(reconnectDelayRef.current, MAX_RECONNECT_DELAY_MS) + jitter;

    reconnectTimerRef.current = setTimeout(() => {
      reconnectTimerRef.current = null;
      reconnectDelayRef.current = Math.min(reconnectDelayRef.current * 2, MAX_RECONNECT_DELAY_MS);
      connect();
    }, delay);
  }, []);

  const connect = useCallback(() => {
    if (typeof window === "undefined") return;

    const token = getCurrentToken();
    if (!token || !orgId || !userId) {
      disconnect("idle");
      return;
    }

    clearTimers();
    socketRef.current?.close(1000, "Reconnect");
    shouldReconnectRef.current = true;
    setStatus("connecting");

    const socket = new WebSocket(buildSocketUrl(token, orgId, userId));
    socketRef.current = socket;

    socket.onopen = () => {
      reconnectDelayRef.current = 1_000;
      setStatus("connected");
      sendRaw({ action: "subscribe", orgId, userId, topics: [`org:${orgId}`, `user:${userId}`] });
      startHeartbeat();
    };

    socket.onmessage = handleMessage;

    socket.onerror = () => {
      setStatus("disconnected");
    };

    socket.onclose = (event) => {
      if (socketRef.current === socket) {
        socketRef.current = null;
      }

      if (heartbeatTimerRef.current) {
        clearInterval(heartbeatTimerRef.current);
        heartbeatTimerRef.current = null;
      }

      if (heartbeatTimeoutRef.current) {
        clearTimeout(heartbeatTimeoutRef.current);
        heartbeatTimeoutRef.current = null;
      }

      setStatus("disconnected");

      if (event.code !== 1000) {
        scheduleReconnect(() => connectRef.current?.());
      }
    };
  }, [clearTimers, disconnect, handleMessage, orgId, scheduleReconnect, sendRaw, startHeartbeat, userId]);

  useEffect(() => {
    connectRef.current = connect;
  }, [connect]);

  useEffect(() => {
    if (authStatus !== "authenticated" || !orgId || !userId) return undefined;

    const timer = setTimeout(() => connect(), 0);

    return () => {
      clearTimeout(timer);
      disconnect("idle");
    };
  }, [authStatus, connect, disconnect, orgId, userId]);

  const subscribe = useCallback((event: string, listener: SocketListener) => {
    const listeners = listenersRef.current.get(event) ?? new Set<SocketListener>();
    listeners.add(listener);
    listenersRef.current.set(event, listeners);

    return () => {
      const current = listenersRef.current.get(event);
      if (!current) return;

      current.delete(listener);
      if (current.size === 0) {
        listenersRef.current.delete(event);
      }
    };
  }, []);

  const send = useCallback((event: string, data?: unknown) => {
    return sendRaw({ event, data });
  }, [sendRaw]);

  const value = useMemo<WebSocketContextValue>(() => ({
    status,
    isConnected: status === "connected",
    subscribe,
    send,
  }), [send, status, subscribe]);

  return <WebSocketContext.Provider value={value}>{children}</WebSocketContext.Provider>;
}

export function useWebSocketContext() {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error("useWebSocketContext must be used within WebSocketProvider");
  }
  return context;
}