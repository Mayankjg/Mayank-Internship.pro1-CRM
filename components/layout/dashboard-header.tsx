"use client";

import { useRouter } from "next/navigation";
import { useLogout } from "@/hooks/use-auth";
import { useAuthStore } from "@/stores/auth-store";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, UserCircle, Bell } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { OrganizationSwitcher } from "./organization-switcher";

export function DashboardHeader() {
    const router = useRouter();
    const { mutate: logout } = useLogout();
    const user = useAuthStore((state) => state.user);
    const userRole = useAuthStore((state) => state.userRole);

    const handleLogout = async () => {
        logout();
    };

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
                            {/* Notification badge - uncomment when you have notifications */}
                            {/* <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500"></span> */}
                            <span className="sr-only">Notifications</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-80 mt-1 rounded-xl shadow-lg font-sans">
                        <DropdownMenuLabel>
                            <div className="flex items-center justify-between">
                                <span className="font-semibold">Notifications</span>
                                <span className="text-xs text-gray-500">Mark all as read</span>
                            </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <div className="p-4 text-center text-sm text-gray-500">
                            No new notifications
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
