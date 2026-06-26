"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { memo, useState } from "react";
import { cn } from "@/lib/utils";
import {
  UserPlus,
  Settings,
  Menu,
  Contact,
  Package,
  Tag,
  FolderTree,
  Handshake,
  Bell,
  ListTodo,
  Mail,
  Signature,
} from "lucide-react";
import { useMobileSidebar } from "@/stores/mobile-sidebar-store";
import { useCurrentPermissions } from "@/hooks/use-current-permissions";
import { filterPermissionedItems, type PermissionRequirement } from "@/lib/permissions";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type NavItem = {
  label: string;
  href: string;
  icon: React.ElementType;
  requiredPermissions?: PermissionRequirement;
};

const navItems: NavItem[] = [
  // { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Leads", href: "/leads", icon: UserPlus, requiredPermissions: "leads:read" },
  { label: "Deals", href: "/deals", icon: Handshake, requiredPermissions: "deals:read" },
  { label: "Contacts", href: "/contacts", icon: Contact, requiredPermissions: "contacts:read" },
  { label: "Emails", href: "/emails", icon: Mail },
  { label: "Signatures", href: "/email-signatures", icon: Signature },
  { label: "Tasks", href: "/tasks", icon: ListTodo },
  { label: "Tags", href: "/tags", icon: Tag, requiredPermissions: ["tags:read", "tags:write"] },
  { label: "Reminders", href: "/reminders", icon: Bell },
  { label: "Products", href: "/products", icon: Package, requiredPermissions: "products:read" },
  { label: "Categories", href: "/categories", icon: FolderTree },
  { label: "Settings", href: "/settings", icon: Settings, requiredPermissions: ["org:settings", "team:read", "team:invite", "roles:read", "roles:write"] },
];

function isActiveRoute(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(href + "/");
}

type NavLinksProps = {
  items: NavItem[];
  pathname: string;
  variant: "desktop" | "mobile";
  onNavigate?: () => void;
  onNavigationAttempt?: (href: string) => void;
};

const NavLinks = memo(function NavLinks({
  items,
  pathname,
  variant,
  onNavigate,
  onNavigationAttempt,
}: NavLinksProps) {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    // Check if there are unsaved changes
    if (typeof window !== "undefined" && (window as Window & { __hasUnsavedChanges?: boolean }).__hasUnsavedChanges) {
      e.preventDefault();

      // Trigger the navigation attempt callback
      if (onNavigationAttempt) {
        onNavigationAttempt(href);
      }
    } else if (onNavigate) {
      onNavigate();
    }
  };

  return (
    <>
      {items.map((item) => {
        const active = isActiveRoute(pathname, item.href);

        if (variant === "desktop") {
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={true}
              onClick={(e) => handleClick(e, item.href)}
              className={cn(
                "relative flex flex-col items-center justify-center gap-1 py-3 w-full text-center transition-colors flex-shrink-0",
                active
                  ? "bg-primary text-white"
                  : "text-slate-300 hover:bg-primary/20 hover:text-white"
              )}
            >
              <div className="relative">
                <item.icon className="h-5 w-5" strokeWidth={1.5} />
              </div>
              <span
                className={cn(
                  "text-[10px] font-medium leading-tight px-1",
                  active ? "text-white" : "text-slate-300"
                )}
              >
                {item.label}
              </span>
            </Link>
          );
        }

        return (
          <Link
            key={item.href}
            href={item.href}
            prefetch={true}
            onClick={(e) => handleClick(e, item.href)}
            className={cn(
              "flex items-center gap-3 px-4 py-3 mx-2 rounded-lg transition-colors",
              active
                ? "bg-primary/10 text-primary"
                : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            )}
          >
            <item.icon className="h-5 w-5" strokeWidth={1.5} />
            <span className="font-medium flex-1">{item.label}</span>
          </Link>
        );
      })}
    </>
  );
});


export const DashboardSidebar = memo(function DashboardSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { isOpen, close } = useMobileSidebar();
  const { permissionKeys, hasFullAccess } = useCurrentPermissions();
  const [showExitDialog, setShowExitDialog] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<string | null>(null);
  const visibleNavItems = filterPermissionedItems(navItems, permissionKeys, hasFullAccess);

  const handleNavigationAttempt = (href: string) => {
    setPendingNavigation(href);
    setShowExitDialog(true);
  };

  const handleConfirmNavigation = () => {
    if (pendingNavigation) {
      // Clear the unsaved changes flag
      if (typeof window !== "undefined") {
        (window as Window & { __hasUnsavedChanges?: boolean }).__hasUnsavedChanges = false;
      }
      setShowExitDialog(false);
      router.push(pendingNavigation);
      setPendingNavigation(null);
    }
  };

  const handleCancelNavigation = () => {
    setShowExitDialog(false);
    setPendingNavigation(null);
  };

  return (
    <>
      <aside className="hidden md:flex fixed left-0 top-0 z-40 h-screen w-[70px] bg-[#2B323A] flex-col">
        {/* Top Fixed Logo */}
        <div className="flex items-center justify-center border-b border-gray-700 flex-shrink-0">
          <Link href="/dashboard" className="flex items-center justify-center">
            <div className="flex items-center justify-center">
              <Image
                src="/Foodchow CRM Logo.svg"
                alt="FoodChow CRM"
                width={40}
                height={40}
                className="w-15 h-15 object-contain"
                priority
              />
            </div>
          </Link>
        </div>

        {/* Scrollable Navigation Only */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          <nav className="flex flex-col items-center pt-2 min-h-full">
            <NavLinks
              items={visibleNavItems}
              pathname={pathname}
              variant="desktop"
              onNavigationAttempt={handleNavigationAttempt}
            />
          </nav>
        </div>
      </aside>

      <Sheet open={isOpen} onOpenChange={close}>
        <SheetContent side="left" className="p-0 w-[280px] bg-white dark:bg-slate-900">
          <SheetTitle className="sr-only">Navigation Menu</SheetTitle>

          <div className="flex flex-col h-full">
            {/* Top Fixed Logo */}
            <div className="flex items-center gap-3 p-4 border-b border-slate-200 dark:border-slate-700 flex-shrink-0">
              <Image
                src="/Foodchow CRM Logo.svg"
                alt="FoodChow CRM"
                width={140}
                height={40}
                className="h-10 w-auto object-contain"
                priority
              />
            </div>

            {/* Scrollable Navigation Only */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden">
              <nav className="py-2">
                <NavLinks
                  items={visibleNavItems}
                  pathname={pathname}
                  variant="mobile"
                  onNavigate={close}
                  onNavigationAttempt={handleNavigationAttempt}
                />
              </nav>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Unsaved Changes Dialog */}
      <AlertDialog open={showExitDialog} onOpenChange={setShowExitDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard unsaved changes?</AlertDialogTitle>
            <AlertDialogDescription>
              You have unsaved changes. Are you sure you want to leave this page? Your changes will be lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancelNavigation}>Keep Editing</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmNavigation} className="bg-destructive hover:bg-destructive/90">
              Discard Changes
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
});

export function MobileSidebarTrigger() {
  const { open } = useMobileSidebar();

  return (
    <button
      onClick={open}
      className="md:hidden p-2 rounded-md text-gray-600 hover:bg-gray-100 transition-colors"
      aria-label="Open navigation menu"
    >
      <Menu className="h-5 w-5" />
    </button>
  );
}

