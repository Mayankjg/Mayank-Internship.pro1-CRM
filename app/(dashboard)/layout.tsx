"use client";

import { DashboardSidebar } from "@/components/layout/dashboard-sidebar";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { useAuthInit } from "@/hooks/use-auth";
import { useMobileSidebar } from "@/stores/mobile-sidebar-store";
import { useOrgStore } from "@/stores/org-store";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Menu } from "lucide-react";
import { AccessDenied } from "@/components/shared/access-denied";
import { useCurrentPermissions } from "@/hooks/use-current-permissions";
import { getRoutePermissionRequirement } from "@/lib/permissions";
import { useRealtimeNotifications } from "@/hooks/use-realtime-notification";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isReady: isAuthReady, authStatus } = useAuthInit();
  const { open } = useMobileSidebar();
  const activeOrg = useOrgStore((state) => state.activeOrg);
  const router = useRouter();
  const pathname = usePathname() ?? "/";
  const { isLoading: isPermissionsLoading, hasFullAccess, canAccess } = useCurrentPermissions();
  const routeRequirement = getRoutePermissionRequirement(pathname);
  const isRouteAllowed = canAccess(routeRequirement);

  // --- FIX: hook stays mounted, feature flag lives in the hook itself ------
  // No need to comment this in/out anymore. When the backend WS server isn't
  // reachable, NEXT_PUBLIC_WS_NOTIFICATIONS_ENABLED=false makes this a no-op
  // (isConnected always false, no reconnect loop, no console spam). Flip the
  // env var on once the backend is deployed — no code change required here.
  const { isConnected } = useRealtimeNotifications();

  useEffect(() => {
    if (isAuthReady) {
      if (authStatus === "unauthenticated") {
        router.replace("/login");
      } else if (authStatus === "authenticated" && !activeOrg) {
        router.replace("/organization");
      }
    }
  }, [isAuthReady, authStatus, activeOrg, router]);

  if (!isAuthReady || authStatus === "unauthenticated" || !activeOrg || (!hasFullAccess && isPermissionsLoading)) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col">
      <DashboardSidebar />
      <div className="md:ml-[70px] flex flex-col flex-1">
        {/* Mobile Header with Menu Button */}
        <div className="md:hidden sticky top-0 z-40 h-14 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center px-4">
          <button
            onClick={open}
            className="p-2 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            aria-label="Open navigation menu"
          >
            <Menu className="h-6 w-6" />
          </button>
          <span className="ml-3 text-lg font-semibold text-slate-900 dark:text-slate-50">CRM</span>

          {isConnected && (
            <div className="ml-auto flex items-center gap-2 text-xs text-green-600 dark:text-green-400">
              <div className="w-2 h-2 rounded-full bg-green-600 dark:bg-green-400 animate-pulse"></div>
              <span className="hidden sm:inline">Live</span>
            </div>
          )}
        </div>

        {/* Desktop Header */}
        <div className="hidden md:block">
          <DashboardHeader />
        </div>

        <main className="flex-1 p-3 sm:p-4 md:p-6">{isRouteAllowed ? children : <AccessDenied />}</main>
      </div>
    </div>
  );
}