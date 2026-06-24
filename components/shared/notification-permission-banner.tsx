"use client";

import { useEffect, useState } from "react";
import { Bell, X } from "lucide-react";
import { toast } from "sonner";

const DISMISSED_KEY = "notif_permission_dismissed_at";
const DISMISS_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function wasDismissedRecently(): boolean {
  try {
    const raw = localStorage.getItem(DISMISSED_KEY);
    if (!raw) return false;
    return Date.now() - Number(raw) < DISMISS_TTL_MS;
  } catch {
    return false;
  }
}

export function NotificationPermissionBanner() {
  const [visible, setVisible] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Don't show if browser doesn't support it, already decided, or recently dismissed
    if (
      typeof window === "undefined" ||
      !("Notification" in window) ||
      Notification.permission !== "default" ||
      wasDismissedRecently()
    ) {
      return;
    }

    // Slide in after 3 seconds so it doesn't feel intrusive on load
    const showTimer = setTimeout(() => {
      setVisible(true);
      requestAnimationFrame(() => setAnimateIn(true));
    }, 3000);

    return () => clearTimeout(showTimer);
  }, []);

  const dismiss = () => {
    setAnimateIn(false);
    setTimeout(() => setVisible(false), 300);
    try {
      localStorage.setItem(DISMISSED_KEY, String(Date.now()));
    } catch {
      // ignore
    }
  };

  const handleAllow = async () => {
    setLoading(true);
    const permission = await Notification.requestPermission();
    setLoading(false);

    if (permission === "granted") {
      toast.success("Browser notifications enabled! You'll be notified even when the tab is in the background.");
    } else if (permission === "denied") {
      toast.info("Notifications blocked. Enable them from your browser's site settings anytime.");
    }

    // Hide banner regardless of outcome
    setAnimateIn(false);
    setTimeout(() => setVisible(false), 300);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Enable browser notifications"
      style={{
        position: "fixed",
        bottom: "24px",
        right: "24px",
        zIndex: 9999,
        width: "340px",
        transform: animateIn ? "translateY(0) scale(1)" : "translateY(16px) scale(0.97)",
        opacity: animateIn ? 1 : 0,
        transition: "transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.25s ease",
        borderRadius: "16px",
        background: "#fff",
        boxShadow: "0 8px 32px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.06)",
        border: "1px solid #e5e7eb",
        overflow: "hidden",
      }}
    >
      {/* Accent bar */}
      <div style={{ height: "3px", background: "linear-gradient(90deg, #4F6EF7, #818cf8)" }} />

      <div style={{ padding: "16px" }}>
        {/* Close button */}
        <button
          onClick={dismiss}
          aria-label="Dismiss"
          style={{
            position: "absolute",
            top: "12px",
            right: "12px",
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: "4px",
            borderRadius: "6px",
            color: "#9ca3af",
            display: "flex",
            alignItems: "center",
          }}
        >
          <X size={15} />
        </button>

        {/* Icon + text */}
        <div style={{ display: "flex", gap: "12px", alignItems: "flex-start", paddingRight: "20px" }}>
          <div
            style={{
              width: "38px",
              height: "38px",
              borderRadius: "10px",
              background: "#EEF1FE",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <Bell size={18} color="#4F6EF7" />
          </div>
          <div>
            <p style={{ margin: 0, fontWeight: 600, fontSize: "14px", color: "#111827", lineHeight: "1.3" }}>
              Stay on top of your leads
            </p>
            <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#6b7280", lineHeight: "1.5" }}>
              Get instant alerts for new assignments, tasks, and reminders — even when this tab is in the background.
            </p>
          </div>
        </div>

        {/* Actions */}
        <div style={{ marginTop: "14px", display: "flex", gap: "8px" }}>
          <button
            onClick={handleAllow}
            disabled={loading}
            style={{
              flex: 1,
              padding: "8px 12px",
              background: loading ? "#818cf8" : "#4F6EF7",
              color: "#fff",
              border: "none",
              borderRadius: "8px",
              fontSize: "13px",
              fontWeight: 600,
              cursor: loading ? "not-allowed" : "pointer",
              transition: "background 0.15s",
            }}
          >
            {loading ? "Requesting…" : "Allow notifications"}
          </button>
          <button
            onClick={dismiss}
            style={{
              padding: "8px 12px",
              background: "#f3f4f6",
              color: "#374151",
              border: "none",
              borderRadius: "8px",
              fontSize: "13px",
              fontWeight: 500,
              cursor: "pointer",
              transition: "background 0.15s",
            }}
          >
            Not now
          </button>
        </div>
      </div>
    </div>
  );
}
