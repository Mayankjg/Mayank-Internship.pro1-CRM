"use client";
import { useRouter } from "next/navigation";
import { useLogout } from "@/hooks/use-auth";
import { useAuthStore } from "@/stores/auth-store";
import { useOrgStore } from "@/stores/org-store";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, UserCircle, Bell, Check, UserPlus, Inbox } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,   
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { OrganizationSwitcher } from "./organization-switcher";
import { 
    useNotifications, 
    useMarkNotificationRead, 
    useMarkAllNotificationsRead 
} from "@/hooks/use-notification";
import { useRealtimeNotifications } from "@/hooks/use-realtime-notification"; 

// Helper to format exact relative time without fuzzy approximations
function formatExactRelativeTime(dateString: string): string {
    const now = new Date();
    const past = new Date(dateString);
    const diffMs = now.getTime() - past.getTime();
    
    if (isNaN(past.getTime())) return "just now";
    
    const diffSecs = Math.floor(diffMs / 1000);
    if (diffSecs < 60) {
        return "just now";
    }
    
    const diffMins = Math.floor(diffSecs / 60);
    if (diffMins < 60) {
        return `${diffMins} minute${diffMins !== 1 ? "s" : ""} ago`;
    }
    
    const diffHours = Math.floor(diffMins / 60);
    const remainingMins = diffMins % 60;
    
    if (diffHours < 24) {
        if (remainingMins === 0) {
            return `${diffHours} hour${diffHours !== 1 ? "s" : ""} ago`;
        }
        return `${diffHours} hour${diffHours !== 1 ? "s" : ""} ${remainingMins} minute${remainingMins !== 1 ? "s" : ""} ago`;
    }
    
    const diffDays = Math.floor(diffHours / 24);
    const remainingHours = diffHours % 24;
    
    if (diffDays < 7) {
        if (remainingHours === 0) {
            return `${diffDays} day${diffDays !== 1 ? "s" : ""} ago`;
        }
        return `${diffDays} day${diffDays !== 1 ? "s" : ""} ${remainingHours} hour${remainingHours !== 1 ? "s" : ""} ago`;
    }
    
    return past.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

export function DashboardHeader() {
    const router = useRouter();
    const { mutate: logout } = useLogout();
    const user = useAuthStore((state) => state.user);
    const userRole = useAuthStore((state) => state.userRole);
    const activeOrg = useOrgStore((state) => state.activeOrg);

    const handleLogout = async () => {
        logout();
    };

    // Get notifications hook. Use fallback empty org ID to keep query safe
    const orgId = activeOrg?.id || "";
    const { data: notifications = [] } = useNotifications(orgId);
    const { mutate: markRead } = useMarkNotificationRead(orgId);
    const { mutate: markAllRead } = useMarkAllNotificationsRead(orgId);
    const { isConnected } = useRealtimeNotifications()
    // Calculate unread count
    const unreadCount = notifications.filter(n => !n.isRead).length;

    // Get display name from user store or fallback
    const displayName = user?.name || user?.email || "User";
    const displayRole = userRole ? userRole.charAt(0).toUpperCase() + userRole.slice(1) : "Member";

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
                            
                            {/* Live Connection status dot (New changes) */}
                            {isConnected && (
                                <span className="absolute bottom-0 right-0 flex h-2.5 w-2.5 rounded-full bg-green-500 ring-2 ring-white"></span>
                            )}
                            
                            {/* Notification Badge */}
                            {unreadCount > 0 && (
                                <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-white">
                                    {unreadCount}
                                </span>
                            )}
                            <span className="sr-only">Notifications</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent side="bottom" align="end" className="w-80 mt-2 rounded-xl shadow-lg font-sans p-0 overflow-hidden">
                        <DropdownMenuLabel className="p-3 bg-gray-50/50 border-b">
                            <div className="flex items-center justify-between">
                                <span className="font-semibold text-sm">Notifications</span>
                                {unreadCount > 0 && (
                                    <button 
                                        onClick={() => markAllRead()}
                                        className="text-xs text-primary hover:underline font-medium cursor-pointer"
                                    >
                                        Mark all as read
                                    </button>
                                )}
                            </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator className="m-0" />
                        
                        <div className="max-h-72 overflow-y-auto">
                            {notifications.length > 0 ? (
                                <div className="divide-y divide-gray-100">
                                    {notifications.map((n) => {
                                        const dateLabel = n.createdAt 
                                            ? formatExactRelativeTime(n.createdAt) 
                                            : "just now";

                                        return (
                                            <div 
                                                key={n.id} 
                                                className={`flex items-start gap-3 p-3 transition-colors ${!n.isRead ? 'bg-primary/5 hover:bg-primary/10' : 'hover:bg-gray-50'}`}
                                            >
                                                {/* Left Icon */}
                                                <div className={`p-2 rounded-full mt-0.5 shrink-0 ${!n.isRead ? 'bg-primary/10 text-primary' : 'bg-gray-100 text-gray-500'}`}>
                                                    <UserPlus size={16} />
                                                </div>

                                                {/* Content */}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center justify-between gap-1">
                                                        <p className={`text-xs font-semibold text-gray-900 truncate ${!n.isRead ? 'font-bold' : ''}`}>
                                                            {n.title}
                                                        </p>
                                                        {!n.isRead && (
                                                            <button 
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    markRead(n.id);
                                                                }}
                                                                className="text-gray-400 hover:text-primary shrink-0 cursor-pointer"
                                                                title="Mark as read"
                                                            >
                                                                <Check size={14} />
                                                            </button>
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-gray-600 mt-0.5 line-clamp-2 leading-relaxed">
                                                        {n.message}
                                                    </p>
                                                    <span className="text-[10px] text-gray-400 block mt-1">
                                                        {dateLabel}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center p-8 text-center text-gray-400">
                                    <Inbox size={32} className="text-gray-300 mb-2" />
                                    <p className="text-xs font-medium">No notifications yet</p>
                                    <p className="text-[11px] text-gray-400 mt-1 max-w-[180px]">
                                        We will let you know when new activities occur.
                                    </p>
                                </div>
                            )}
                        </div>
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