"use client";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { useOrgStore } from "@/stores/org-store";
import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotifications, useUnreadNotificationCount } from "@/hooks/use-notification";
import type { NotificationItem } from "@/types";
import { useLogout } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Search, UserCircle, Bell, ArrowRight } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { OrganizationSwitcher } from "./organization-switcher";
import { ScrollArea } from "@/components/ui/scroll-area";

// Builds an internal route from the notification payload.
// Returns null if the notification has no navigable target.
function getNotificationUrl(notification: NotificationItem): string | null {
    const payload = notification.payload;
    if (!payload) return null;
    if (payload.lead_id) return `/leads/${payload.lead_id}`;
    if (payload.deal_id) return `/deals/${payload.deal_id}`;
    return null;
}

export function DashboardHeader() {
    const router = useRouter();
    const { mutate: logout } = useLogout();
    const user = useAuthStore((state) => state.user);
    const userRole = useAuthStore((state) => state.userRole);
    const activeOrg = useOrgStore((state) => state.activeOrg);
    const orgId = activeOrg?.id ?? "";
    const { data: notificationData, isLoading: isLoadingNotifications } = useNotifications(orgId, { page: 1, limit: 10 });
    const markNotificationRead = useMarkNotificationRead(orgId);
    const markAllNotificationsRead = useMarkAllNotificationsRead(orgId);
    const notifications = notificationData?.notifications ?? [];
    // Real server-side unread count — not limited to the 10 fetched items.
    const { data: unreadCount = 0 } = useUnreadNotificationCount(orgId);

    const handleLogout = async () => {
        logout();
    };

    // Get display name from user store or fallback
    const displayName = user?.name || user?.email || "User";
    const displayRole = userRole ? userRole.charAt(0).toUpperCase() + userRole.slice(1) : "Member";

    const formatNotificationTime = (value: string) => {
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return "";

        return date.toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            hour: "numeric",
            minute: "2-digit",
        });
    };

    return (
        <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b bg-white/80 px-4 backdrop-blur-md sm:px-6">
            <div className="flex items-center gap-3">
                {/* Organization Switcher */}
                <OrganizationSwitcher />
            </div>

            <div className="flex items-center gap-2 md:gap-4">
                <div className="relative hidden md:flex w-full max-w-sm items-center">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                        placeholder="Search customers, leads..."
                        className="w-full bg-gray-50/50 pl-9 border-gray-200 focus:bg-white transition-all rounded-full h-9 shadow-sm"
                    />
                </div>

                {/* Notifications Bell */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="relative rounded-full h-9 w-9 flex-shrink-0 hover:bg-gray-100"
                        >
                            <Bell size={20} className="text-gray-600" />
                            {unreadCount > 0 ? (
                                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold leading-none text-white">
                                    {unreadCount > 9 ? "9+" : unreadCount}
                                </span>
                            ) : null}
                            <span className="sr-only">Notifications</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-80 mt-1 rounded-xl shadow-lg font-sans">
                        <DropdownMenuLabel>
                            <div className="flex items-center justify-between">
                                <span className="font-semibold">Notifications</span>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    className="h-7 px-2 text-xs text-gray-500 hover:text-gray-900"
                                    disabled={!unreadCount || markAllNotificationsRead.isPending}
                                    onClick={(event) => {
                                        event.preventDefault();
                                        markAllNotificationsRead.mutate();
                                    }}
                                >
                                    Mark all as read
                                </Button>
                            </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        {isLoadingNotifications ? (
                            <div className="p-4 text-center text-sm text-gray-500">
                                Loading notifications...
                            </div>
                        ) : notifications.length === 0 ? (
                            <div className="p-4 text-center text-sm text-gray-500">
                                No new notifications
                            </div>
                        ) : (
                            <ScrollArea className="max-h-96">
                                <div className="py-1">
                                    {notifications.map((notification) => {
                                        const isUnread = !notification.read_at;

                                        return (
                                            <button
                                                key={notification.id}
                                                type="button"
                                                className={cn(
                                                    "flex w-full gap-3 px-3 py-3 text-left transition-colors hover:bg-gray-50",
                                                    isUnread && "bg-blue-50/60",
                                                    getNotificationUrl(notification) && "cursor-pointer"
                                                )}
                                                onClick={() => {
                                                    if (isUnread) {
                                                        markNotificationRead.mutate(notification.id);
                                                    }
                                                    const url = getNotificationUrl(notification);
                                                    if (url) {
                                                        router.push(url);
                                                    }
                                                }}
                                            >
                                                <span
                                                    className={cn(
                                                        "mt-1 h-2 w-2 flex-shrink-0 rounded-full",
                                                        isUnread ? "bg-blue-600" : "bg-gray-200"
                                                    )}
                                                />
                                                <span className="min-w-0 flex-1">
                                                    <span className="block truncate text-sm font-medium text-gray-900">
                                                        {notification.title}
                                                    </span>
                                                    <span className="mt-0.5 line-clamp-2 block text-xs leading-5 text-gray-600">
                                                        {notification.message}
                                                    </span>
                                                    <span className="mt-1 block text-[11px] text-gray-400">
                                                        {formatNotificationTime(notification.created_at)}
                                                    </span>
                                                </span>
                                                {getNotificationUrl(notification) && (
                                                    <ArrowRight className="mt-1 h-3.5 w-3.5 flex-shrink-0 text-gray-400" />
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </ScrollArea>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>

                {/* User Menu */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="rounded-full h-9 w-9 flex-shrink-0 hover:bg-gray-100"
                        >
                            <UserCircle size={24} className="text-gray-600" />
                            <span className="sr-only">User menu</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56 mt-1 rounded-xl shadow-lg font-sans">
                        <DropdownMenuLabel>
                            <div className="flex flex-col space-y-1">
                                <p className="text-sm font-medium leading-none">
                                    {displayName}
                                </p>
                                <p className="text-xs leading-none text-gray-500">
                                    {displayRole}
                                </p>
                            </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            className="cursor-pointer"
                            onClick={() => router.push("/dashboard/profile")}
                        >
                            Profile
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            className="cursor-pointer"
                            onClick={() => router.push("/dashboard/settings")}
                        >
                            Settings
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            className="text-red-600 cursor-pointer focus:bg-red-50 focus:text-red-700"
                            onClick={handleLogout}
                        >
                            Log out
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}
