import { useEffect, useRef, useCallback, useState } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { useOrgStore } from "@/stores/org-store";
import { getCurrentToken } from "@/lib/core/api";

interface WebSocketMessage {
  type: string;
  data: any;
  timestamp?: string;
}

interface UseWebSocketOptions {
  onMessage?: (message: WebSocketMessage) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (error: Event) => void;
  autoReconnect?: boolean;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
  /**
   * Master switch. Keep this `false` until the backend WS server is actually
   * deployed/reachable — flip it on via NEXT_PUBLIC_WS_NOTIFICATIONS_ENABLED,
   * no code changes needed at the call site.
   */
  enabled?: boolean;
}

const getWsBaseUrl = () => {
  if (process.env.NEXT_PUBLIC_WS_BASE) {
    return process.env.NEXT_PUBLIC_WS_BASE;
  }
  const apiBase = process.env.NEXT_PUBLIC_API_BASE;
  if (apiBase) {
    try {
      const url = new URL(apiBase);
      const protocol = url.protocol === "https:" ? "wss:" : "ws:";
      return `${protocol}//${url.host}`;
    } catch {
      // Fallback
    }
  }
  return "https://azzie-unthrottled-greetingly.ngrok-free.dev";
};

const WS_BASE_URL = getWsBaseUrl();
export function useWebSocket(options: UseWebSocketOptions = {}) {
  const {
    onMessage,
    onConnect,
    onDisconnect,
    onError,
    autoReconnect = true,
    reconnectInterval = 3000,
    maxReconnectAttempts = 5,
    enabled = true,
  } = options;

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const isManualDisconnectRef = useRef(false);

  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  const authStatus = useAuthStore((state) => state.authStatus);
  // Read only the primitive id, not the whole org object — avoids reconnects
  // caused by an org store update that doesn't actually change the org.
  const orgId = useOrgStore((state) => state.activeOrg?.id ?? null);

  // --- FIX: keep latest callbacks in refs -----------------------------------
  // The caller (use-realtime-notification.ts) passes new inline functions on
  // every render. If `connect` depended on them directly, its identity would
  // change every render, which would tear down and reopen the socket in a
  // tight loop. Refs let us always call the *latest* callback without that
  // identity ever changing.
  const onMessageRef = useRef(onMessage);
  const onConnectRef = useRef(onConnect);
  const onDisconnectRef = useRef(onDisconnect);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onMessageRef.current = onMessage;
    onConnectRef.current = onConnect;
    onDisconnectRef.current = onDisconnect;
    onErrorRef.current = onError;
  }, [onMessage, onConnect, onDisconnect, onError]);

  const clearReconnectTimer = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
  }, []);

  const connect = useCallback(() => {
    if (!enabled) return;
    if (authStatus !== "authenticated" || !orgId) return;

    // Already open or in the middle of opening — never stack a duplicate socket
    if (
      wsRef.current?.readyState === WebSocket.OPEN ||
      wsRef.current?.readyState === WebSocket.CONNECTING
    ) {
      return;
    }

    const token = getCurrentToken();
    if (!token) {
      setConnectionError("Authentication token not available");
      return;
    }

    isManualDisconnectRef.current = false;

    let ws: WebSocket;
    try {
      ws = new WebSocket(`${WS_BASE_URL}/ws?token=${token}&orgId=${orgId}`);
    } catch {
      setConnectionError("Failed to establish WebSocket connection");
      return;
    }
    wsRef.current = ws;

    ws.onopen = () => {
      setIsConnected(true);
      setConnectionError(null);
      reconnectAttemptsRef.current = 0;
      onConnectRef.current?.();
    };

    ws.onmessage = (event) => {
      try {
        const message: WebSocketMessage = JSON.parse(event.data);
        onMessageRef.current?.(message);
      } catch {
        // Malformed frame — drop it, never let it crash the app
      }
    };

    ws.onerror = (event) => {
      setConnectionError("WebSocket connection error");
      onErrorRef.current?.(event);
    };

    ws.onclose = () => {
      setIsConnected(false);
      wsRef.current = null;
      onDisconnectRef.current?.();

      // --- FIX: don't reconnect after an intentional close ------------------
      // Previously, calling disconnect() (logout, org switch, unmount) still
      // fell through to the reconnect logic below, scheduling a pointless
      // reconnect attempt a few seconds later.
      if (isManualDisconnectRef.current) return;
      if (!enabled) return;

      if (autoReconnect && reconnectAttemptsRef.current < maxReconnectAttempts) {
        reconnectAttemptsRef.current += 1;
        clearReconnectTimer();
        reconnectTimeoutRef.current = setTimeout(() => {
          connect();
        }, reconnectInterval);
      } else if (reconnectAttemptsRef.current >= maxReconnectAttempts) {
        setConnectionError("Failed to connect after multiple attempts");
      }
    };
    // Callbacks are intentionally NOT in this dependency array — they're
    // read through the refs above. Only things that genuinely require a new
    // connection are listed here.
  }, [enabled, authStatus, orgId, autoReconnect, reconnectInterval, maxReconnectAttempts, clearReconnectTimer]);

  const disconnect = useCallback(() => {
    isManualDisconnectRef.current = true;
    clearReconnectTimer();
    reconnectAttemptsRef.current = 0;

    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
      setIsConnected(false);
    }
  }, [clearReconnectTimer]);

  const send = useCallback((data: any) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data));
      return true;
    }
    return false;
  }, []);

  useEffect(() => {
    if (!enabled) {
      disconnect();
      return;
    }

    connect();
    return () => {
      disconnect();
    };
  }, [enabled, connect, disconnect]);

  return {
    isConnected,
    connectionError,
    send,
    connect,
    disconnect,
  };
}