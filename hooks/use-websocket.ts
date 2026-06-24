"use client";

import { useEffect, useRef } from "react";
import { useWebSocketContext } from "@/providers/websocket-provider";

type SocketListener = (data: unknown) => void;

/**
 * Subscribe to a WebSocket event.
 *
 * The listener does NOT need to be wrapped in useCallback — the hook
 * uses a stable ref internally so the subscription is only recreated
 * when `event` changes, never because the listener function changed.
 */
export function useWebSocket(event: string, listener: SocketListener) {
  const { subscribe } = useWebSocketContext();

  // Always hold the latest listener without it being a dependency.
  const listenerRef = useRef(listener);
  useEffect(() => {
    listenerRef.current = listener;
  });

  useEffect(() => {
    // Stable wrapper — created once per event, always calls the latest listener.
    return subscribe(event, (data) => listenerRef.current(data));
  }, [event, subscribe]);
}