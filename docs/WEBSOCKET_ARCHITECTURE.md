# WebSocket Architecture & Integration Guide

This document outlines the proposed design, protocol, and integration strategy for implementing real-time WebSockets in the CRM frontend application.

---

## 1. Overview
To deliver a responsive, collaborative CRM experience, WebSockets will be introduced to handle real-time events. This eliminates the need for expensive API polling and keeps the user interface in sync across multiple team members.

### Core Real-Time Use Cases:
1. **Real-time Notifications:** Real-time push alerts (toasts, bell icon updates) when another member assigns a task, updates a lead, or when a scheduled reminder fires.
2. **Kanban & Pipeline Synchronization:** Instant updates on lead stages and deals when updated by other team members, triggering React Query cache invalidations.
3. **Leads Activity Stream:** Instant updates to the activity timeline on the lead's detail page (new notes, logs, or status changes).
4. **Online Status Indicator:** Real-time feedback showing which team members are currently online and active in the workspace.

---

## 2. Directory Structure

We recommend placing WebSocket-related logic in the following folders:

```text
crm/
├── docs/
│   └── WEBSOCKET_ARCHITECTURE.md         # This Documentation
├── providers/
│   └── websocket-provider.tsx            # Connection Manager & Context Provider
├── hooks/
│   └── use-websocket.ts                  # Component-level hook to listen for events
├── stores/
│   └── notification-store.ts             # Zustand state for notifications list & count
```

---

## 3. Protocol & Handshake Flow

The CRM utilizes JWT (JSON Web Tokens) for authentication. When the WebSocket connection is initiated, it must verify the user's identity before routing events.

### Handshake Lifecycle
```mermaid
sequenceDiagram
    autonumber
    participant Client as Next.js Client
    participant API as Axios Auth Manager
    participant WS as WebSocket Server
    
    Client->>API: Retrieve Current JWT (getCurrentToken)
    Note over Client, WS: Establish connection with Auth Query Param
    Client->>WS: Connect to wss://api.foodchow.app/ws?token=JWT_TOKEN
    WS->>WS: Validate JWT & Extract User & Org context
    alt Token is Valid
        WS-->>Client: Connection Established (onopen)
        Client->>WS: Send Subscription message: { action: "subscribe", topics: ["org:orgId", "user:userId"] }
        WS-->>Client: Subscription confirmed
    else Token is Invalid / Expired
        WS-->>Client: Connection Closed (4001 Unauthorized)
        Client->>API: trigger Refresh Token flow
    end
```

### Heartbeat (Ping-Pong) & Connection Monitoring
To prevent load balancers, proxies, or firewalls from closing idle connections, a regular heartbeat must be maintained:
* **Interval:** The client sends a `"ping"` message every `30` seconds.
* **Timeout:** If the client doesn't receive a `"pong"` response from the server within `10` seconds of sending a `"ping"`, it considers the connection dead and triggers the reconnect sequence.

---

## 4. Implementation Code

Below are proposed production-ready implementations designed to fit perfectly with the CRM's current architecture (using Zustand for global state, Axios token helpers, and Radix UI + Sonner for user-facing elements).

### A. Zustand Notification Store (`stores/notification-store.ts`)
Create a global store to manage the collection of notifications in memory.

```typescript
import { create } from "zustand";

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  type: "task" | "lead" | "reminder" | "system";
  isRead: boolean;
  createdAt: string;
  referenceId?: string;
}

interface NotificationState {
  notifications: NotificationItem[];
  unreadCount: number;
  addNotification: (notification: Omit<NotificationItem, "isRead" | "createdAt">) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearNotifications: () => void;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: [],
  unreadCount: 0,

  addNotification: (notification) =>
    set((state) => {
      const newItem: NotificationItem = {
        ...notification,
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      return {
        notifications: [newItem, ...state.notifications],
        unreadCount: state.unreadCount + 1,
      };
    }),

  markAsRead: (id) =>
    set((state) => {
      const updated = state.notifications.map((n) =>
        n.id === id ? { ...n, isRead: true } : n
      );
      const newUnread = updated.filter((n) => !n.isRead).length;
      return { notifications: updated, unreadCount: newUnread };
    }),

  markAllAsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
      unreadCount: 0,
    })),

  clearNotifications: () =>
    set({
      notifications: [],
      unreadCount: 0,
    }),
}));
```

---

### B. WebSocket Context & Connection Manager (`providers/websocket-provider.tsx`)
This provider manages connection establishment, message demultiplexing, heartbeats, and exponential backoff.

```typescript
"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { getCurrentToken } from "@/lib/core/api";
import { useAuthStore } from "@/stores/auth-store";
import { useNotificationStore } from "@/stores/notification-store";
import { toast } from "sonner";

// WebSocket event type definition
export interface WsEvent {
  event: string;
  data: any;
}

type EventListener = (data: any) => void;

interface WebSocketContextType {
  isConnected: boolean;
  subscribe: (event: string, callback: EventListener) => () => void;
  send: (action: string, data: any) => void;
}

const WebSocketContext = createContext<WebSocketContextType | null>(null);

export const useWebSocketContext = () => {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error("useWebSocketContext must be used within a WebSocketProvider");
  }
  return context;
};

export const WebSocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isConnected, setIsConnected] = useState(false);
  const ws = useRef<WebSocket | null>(null);
  const listeners = useRef<Map<string, Set<EventListener>>>(new Map());
  const reconnectTimeout = useRef<NodeJS.Timeout | null>(null);
  const reconnectDelay = useRef(1000); // Start reconnect delay at 1s
  const pingInterval = useRef<NodeJS.Timeout | null>(null);
  const pongTimeout = useRef<NodeJS.Timeout | null>(null);

  const { authStatus, user } = useAuthStore();
  const { addNotification } = useNotificationStore();

  const maxReconnectDelay = 30000; // Cap backoff at 30 seconds

  // Clean up listeners and connection on unmount
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, []);

  // Monitor auth state changes to connect/disconnect
  useEffect(() => {
    if (authStatus === "authenticated" && user) {
      connect();
    } else {
      disconnect();
    }
  }, [authStatus, user]);

  const disconnect = () => {
    // Clear timeouts and intervals
    if (reconnectTimeout.current) clearTimeout(reconnectTimeout.current);
    if (pingInterval.current) clearInterval(pingInterval.current);
    if (pongTimeout.current) clearTimeout(pongTimeout.current);

    if (ws.current) {
      ws.current.onclose = null; // Prevent onclose handler from firing reconnection
      ws.current.close();
      ws.current = null;
    }
    setIsConnected(false);
  };

  const connect = () => {
    disconnect(); // Ensure any old connection is cleaned up

    const token = getCurrentToken();
    if (!token) {
      console.warn("[WebSocket] No access token available. Skipping connection.");
      return;
    }

    const wsUrl = new URL(process.env.NEXT_PUBLIC_WS_URL || "wss://api.foodchow.app/ws");
    wsUrl.searchParams.append("token", token);

    console.log("[WebSocket] Connecting...");
    ws.current = new WebSocket(wsUrl.toString());

    ws.current.onopen = () => {
      console.log("[WebSocket] Connected successfully");
      setIsConnected(true);
      reconnectDelay.current = 1000; // Reset reconnect delay on successful connection

      // Setup Heartbeat Ping-Pong
      startHeartbeat();

      // Send join workspace/org message
      if (user?.orgId) {
        send("subscribe", { topics: [`org:${user.orgId}`, `user:${user.customer_id}`] });
      }
    };

    ws.current.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);

        // Handle heartbeat response
        if (payload.type === "pong") {
          if (pongTimeout.current) {
            clearTimeout(pongTimeout.current);
            pongTimeout.current = null;
          }
          return;
        }

        // Trigger events to custom listeners
        if (payload.event) {
          triggerEvent(payload.event, payload.data);
        }

        // Handle global real-time notifications automatically
        if (payload.event === "notification:new") {
          const notif = payload.data;
          addNotification(notif);
          toast(notif.title, {
            description: notif.description,
            duration: 5000,
          });
        }
      } catch (err) {
        console.error("[WebSocket] Failed to parse message:", err);
      }
    };

    ws.current.onclose = (event) => {
      setIsConnected(false);
      console.log(`[WebSocket] Connection closed (code: ${event.code})`);

      // Attempt reconnection unless normal close
      if (event.code !== 1000) {
        scheduleReconnection();
      }
    };

    ws.current.onerror = (error) => {
      console.error("[WebSocket] Error details:", error);
    };
  };

  const startHeartbeat = () => {
    if (pingInterval.current) clearInterval(pingInterval.current);
    if (pongTimeout.current) clearTimeout(pongTimeout.current);

    pingInterval.current = setInterval(() => {
      if (ws.current && ws.current.readyState === WebSocket.OPEN) {
        ws.current.send(JSON.stringify({ type: "ping" }));
        
        // Wait 10s for pong response
        pongTimeout.current = setTimeout(() => {
          console.warn("[WebSocket] Ping timeout, closing connection...");
          ws.current?.close();
        }, 10000);
      }
    }, 30000); // every 30s
  };

  const scheduleReconnection = () => {
    if (reconnectTimeout.current) clearTimeout(reconnectTimeout.current);

    // Apply exponential backoff with jitter
    const jitter = Math.random() * 500;
    const delay = Math.min(reconnectDelay.current, maxReconnectDelay) + jitter;

    console.log(`[WebSocket] Scheduling reconnection in ${(delay / 1000).toFixed(1)}s`);
    
    reconnectTimeout.current = setTimeout(() => {
      reconnectDelay.current = reconnectDelay.current * 2; // exponential backoff
      connect();
    }, delay);
  };

  const triggerEvent = (event: string, data: any) => {
    const list = listeners.current.get(event);
    if (list) {
      list.forEach((cb) => {
        try {
          cb(data);
        } catch (e) {
          console.error(`[WebSocket] Error in event listener for ${event}:`, e);
        }
      });
    }
  };

  const subscribe = (event: string, callback: EventListener) => {
    if (!listeners.current.has(event)) {
      listeners.current.set(event, new Set());
    }
    listeners.current.get(event)!.add(callback);

    // Return unsubscription cleanup function
    return () => {
      const list = listeners.current.get(event);
      if (list) {
        list.delete(callback);
        if (list.size === 0) {
          listeners.current.delete(event);
        }
      }
    };
  };

  const send = (action: string, data: any) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({ action, data }));
    } else {
      console.warn(`[WebSocket] Cannot send message, socket is not open. Action: ${action}`);
    }
  };

  return (
    <WebSocketContext.Provider value={{ isConnected, subscribe, send }}>
      {children}
    </WebSocketContext.Provider>
  );
};
```

---

### C. Component-Level Custom Subscription Hook (`hooks/use-websocket.ts`)
Provides a clean, React-friendly hook to subscribe to WebSocket events and automatically clean up subscription on component unmount.

```typescript
import { useEffect } from "react";
import { useWebSocketContext } from "@/providers/websocket-provider";

/**
 * Hook to subscribe to a WebSocket event.
 * Automatically cleans up subscription on unmount.
 * 
 * @param event The event channel/name to listen to (e.g. "lead:updated")
 * @param callback Callback executed when the event is received
 */
export function useWebSocket(event: string, callback: (data: any) => void) {
  const { subscribe } = useWebSocketContext();

  useEffect(() => {
    const unsubscribe = subscribe(event, callback);
    return () => {
      unsubscribe();
    };
  }, [event, callback, subscribe]);
}
```

---

## 5. Integrating with Frontend Components

### Step 1: Wrap App Providers
Add the `WebSocketProvider` inside `app/providers.tsx` so that it is available throughout the workspace components.

```diff
  "use client";
  
  import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
  import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
+ import { WebSocketProvider } from "@/providers/websocket-provider";
  import { Toaster } from "sonner";
  import { useState } from "react";
  
  export function Providers({ children }: { children: React.ReactNode }) {
    // ... queryClient state initialization
  
    return (
      <QueryClientProvider client={queryClient}>
-       {children}
+       <WebSocketProvider>
+         {children}
+       </WebSocketProvider>
        <Toaster position="top-right" richColors />
        <ReactQueryDevtools initialIsOpen={false} />
      </QueryClientProvider>
    );
  }
```

---

### Step 2: Implement Real-Time State Invalidation
Use the hook in listing components to automatically refresh lead pipelines or deal statuses when another teammate makes modifications:

```tsx
import { useWebSocket } from "@/hooks/use-websocket";
import { useQueryClient } from "@tanstack/react-query";

export function LeadPipelineContainer() {
  const queryClient = useQueryClient();

  // Listen for real-time lead updates and invalidate the react-query cache
  useWebSocket("lead:updated", (data) => {
    console.log("Lead updated in real-time:", data);
    // Invalidate lead lists/details to trigger automatic server refetch
    queryClient.invalidateQueries({ queryKey: ["leads"] });
  });

  return (
    // ... Lead Pipeline rendering logic
  );
}
```

---

### Step 3: Wire Up the Notifications Bell (`components/layout/dashboard-header.tsx`)
Connect the Zustand notification store to the header to show a dynamic unread count and real-time list of messages.

```tsx
import { useNotificationStore } from "@/stores/notification-store";
import { Bell, UserCircle, Search } from "lucide-react";

export function DashboardHeader() {
  const { notifications, unreadCount, markAllAsRead, markAsRead } = useNotificationStore();

  return (
    // ...
    {/* Notifications Bell */}
    <DropdownMenu>
        <DropdownMenuTrigger asChild>
            <Button 
                variant="ghost" 
                size="icon" 
                className="relative rounded-full h-9 w-9 flex-shrink-0 hover:bg-gray-100"
            >
                <Bell size={20} className="text-gray-600" />
                {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 h-4 w-4 text-[10px] font-bold text-white bg-red-500 rounded-full flex items-center justify-center animate-bounce">
                        {unreadCount}
                    </span>
                )}
                <span className="sr-only">Notifications</span>
            </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-80 mt-1 rounded-xl shadow-lg font-sans">
            <DropdownMenuLabel>
                <div className="flex items-center justify-between">
                    <span className="font-semibold">Notifications</span>
                    <button 
                        onClick={markAllAsRead} 
                        className="text-xs text-blue-600 hover:text-blue-800 transition"
                    >
                        Mark all as read
                    </button>
                </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="max-h-64 overflow-y-auto">
                {notifications.length === 0 ? (
                    <div className="p-4 text-center text-sm text-gray-500">
                        No new notifications
                    </div>
                ) : (
                    notifications.map((notif) => (
                        <div 
                            key={notif.id} 
                            onClick={() => markAsRead(notif.id)}
                            className={`p-3 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition ${
                                !notif.isRead ? "bg-blue-50/40" : ""
                            }`}
                        >
                            <div className="font-semibold text-xs text-gray-800">{notif.title}</div>
                            <div className="text-xs text-gray-500 mt-0.5">{notif.description}</div>
                            <div className="text-[10px] text-gray-400 mt-1">
                                {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </DropdownMenuContent>
    </DropdownMenu>
    // ...
  );
}
```

---

## 6. Offline Support & Edge Cases

When deploying WebSockets to production, the frontend should robustly handle network interruptions:

1. **Background Tab Suspends:** Browsers often throttle or suspend timers/websockets in background tabs. The heartbeat check will automatically detect when the socket closes on tab wakeup and reconnect instantly.
2. **Token Expiry on Socket Reconnect:** If the user is active for long hours and the socket drops, the client tries to reconnect. The connection sequence calls `getCurrentToken()`. If the token is expired, `getCurrentToken()` will fetch a new token before connection establishment.
3. **Graceful Degradation:** If the WebSocket server is entirely down, the client will exponentially back off (e.g. 1s, 2s, 4s, 8s, up to 30s) and stay offline without crashing the UI. Standard HTTP requests (like React Query queries) will continue functioning normally.
